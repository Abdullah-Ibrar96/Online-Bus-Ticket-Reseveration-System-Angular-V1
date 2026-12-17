import { Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { EmployeeAccount } from '../../../models/module2.models';
import { EmployeeService } from '../../../services/employee.service';
import { NotificationService } from '../../../services/notification.service';
import { PageHeaderComponent } from '../../../shared/page-header/page-header.component';
import { StatusBadgeComponent } from '../../../shared/status-badge/status-badge.component';

@Component({
  selector: 'app-employee-management-page',
  imports: [CommonModule, ReactiveFormsModule, RouterLink, PageHeaderComponent, StatusBadgeComponent],
  templateUrl: './employee-management.page.html',
  styleUrl: './employee-management.page.scss',
})
export class EmployeeManagementPage {
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly employeeService = inject(EmployeeService);
  readonly notifications = inject(NotificationService);

  readonly search = signal('');
  readonly locationFilter = signal('');
  readonly statusFilter = signal('');
  readonly sortKey = signal<keyof EmployeeAccount>('name');
  readonly sortAscending = signal(true);
  readonly page = signal(1);
  readonly pageSize = 8;
  readonly selectedEmployee = signal<EmployeeAccount | null>(null);
  readonly pendingStatus = signal<EmployeeAccount | null>(null);
  readonly mode: 'list' | 'create' | 'edit';
  readonly editingId: number | null;

  readonly form = this.fb.nonNullable.group({
    name: ['', Validators.required],
    age: [18, [Validators.required, Validators.min(18), Validators.max(100)]],
    gender: ['Male' as 'Male' | 'Female' | 'Other'],
    qualification: ['', Validators.required],
    location: ['', Validators.required],
    contactNumber: ['', [Validators.required, Validators.pattern(/^[0-9+\-\s]{7,15}$/)]],
    email: ['', [Validators.required, Validators.email]],
    residentialAddress: [''],
    identificationCode: ['', [Validators.required, Validators.pattern(/^\d{6}$/)]],
    username: ['', [Validators.required, Validators.minLength(4)]],
    password: [''],
    confirmPassword: [''],
    status: ['Active' as 'Active' | 'Inactive', Validators.required],
  });

  readonly filteredEmployees = computed(() => {
    const term = this.search().trim().toLowerCase();
    let records = this.employeeService.employees().filter((employee) =>
      (!term ||
        employee.name.toLowerCase().includes(term) ||
        employee.username.toLowerCase().includes(term) ||
        employee.identificationCode.includes(term)) &&
      (!this.locationFilter() ||
        employee.location.toLowerCase().includes(this.locationFilter().toLowerCase())) &&
      (!this.statusFilter() || employee.status === this.statusFilter()),
    );
    const key = this.sortKey();
    records = [...records].sort((a, b) => {
      const left = a[key];
      const right = b[key];
      const result = typeof left === 'number' && typeof right === 'number'
        ? left - right
        : String(left ?? '').localeCompare(String(right ?? ''));
      return this.sortAscending() ? result : -result;
    });
    return records;
  });

  readonly pagedEmployees = computed(() => {
    const start = (this.page() - 1) * this.pageSize;
    return this.filteredEmployees().slice(start, start + this.pageSize);
  });

  readonly pageCount = computed(() =>
    Math.max(1, Math.ceil(this.filteredEmployees().length / this.pageSize)),
  );
  readonly pages = computed(() =>
    Array.from({ length: this.pageCount() }, (_, index) => index + 1),
  );

  constructor() {
    const segments = this.route.snapshot.url.map((segment) => segment.path);
    this.editingId = this.route.snapshot.paramMap.get('id')
      ? Number(this.route.snapshot.paramMap.get('id'))
      : null;
    this.mode = segments.includes('create') ? 'create'
      : segments.includes('edit') ? 'edit'
      : 'list';

    if (this.mode === 'create') {
      this.form.controls.identificationCode.setValue(this.employeeService.generateCode());
      this.form.controls.identificationCode.disable();
      this.form.controls.password.setValidators([
        Validators.required,
        Validators.minLength(8),
        Validators.pattern(/^(?=.*[A-Za-z])(?=.*\d).+$/),
      ]);
      this.form.controls.confirmPassword.setValidators([Validators.required]);
      this.form.controls.password.updateValueAndValidity();
      this.form.controls.confirmPassword.updateValueAndValidity();
    }

    if (this.mode === 'edit' && this.editingId !== null) {
      const employee = this.employeeService.getById(this.editingId);
      if (employee) {
        this.form.patchValue({
          name: employee.name,
          age: employee.age,
          gender: employee.gender,
          qualification: employee.qualification,
          location: employee.location,
          contactNumber: employee.contactNumber,
          email: employee.email,
          residentialAddress: employee.residentialAddress,
          identificationCode: employee.identificationCode,
          username: employee.username,
          status: employee.status,
        });
        this.form.controls.identificationCode.disable();
        this.form.controls.password.disable();
        this.form.controls.confirmPassword.disable();
      } else void this.router.navigate(['/admin/employees']);
    }
  }

  resetForm(): void {
    const code = this.mode === 'create' ? this.employeeService.generateCode() : '';
    this.form.reset({
      name: '', age: 18, gender: 'Male', qualification: '', location: '',
      contactNumber: '', email: '', residentialAddress: '',
      identificationCode: code, username: '', password: '', confirmPassword: '',
      status: 'Active',
    });
  }

  save(): void {
    this.form.markAllAsTouched();
    const value = this.form.getRawValue();
    if (this.form.invalid) return;
    if (this.mode === 'create' && value.password !== value.confirmPassword) {
      this.notifications.show('Password and confirmation do not match.', 'danger');
      return;
    }
    if (!this.employeeService.isUsernameUnique(value.username, this.editingId ?? undefined)) {
      this.notifications.show('This username is already in use.', 'danger');
      return;
    }

    const base = this.mode === 'edit' && this.editingId !== null
      ? this.employeeService.getById(this.editingId)!
      : undefined;
    const employee: EmployeeAccount = {
      employeeId: base?.employeeId ?? Math.max(0, ...this.employeeService.employees().map((item) => item.employeeId)) + 1,
      identificationCode: base?.identificationCode ?? value.identificationCode,
      name: value.name.trim(),
      age: value.age,
      gender: value.gender,
      qualification: value.qualification.trim(),
      location: value.location.trim(),
      contactNumber: value.contactNumber.trim(),
      email: value.email.trim(),
      residentialAddress: value.residentialAddress.trim(),
      username: value.username.trim(),
      password: this.mode === 'create' ? value.password : undefined,
      status: value.status,
      createdDate: base?.createdDate ?? new Date().toISOString().slice(0, 10),
    };

    if (this.mode === 'edit' && this.editingId !== null) {
      this.employeeService.update(this.editingId, employee);
      this.notifications.show('Employee information updated successfully.');
    } else {
      this.employeeService.create(employee);
      this.notifications.show('Employee account created successfully.');
    }
    void this.router.navigate(['/admin/employees']);
  }

  sort(key: keyof EmployeeAccount): void {
    if (this.sortKey() === key) this.sortAscending.update((value) => !value);
    else {
      this.sortKey.set(key);
      this.sortAscending.set(true);
    }
  }

  changePage(page: number): void {
    if (page >= 1 && page <= this.pageCount()) this.page.set(page);
  }

  confirmStatusChange(): void {
    const employee = this.pendingStatus();
    if (!employee) return;
    const nextStatus = employee.status === 'Active' ? 'Inactive' : 'Active';
    this.employeeService.update(employee.employeeId, { ...employee, status: nextStatus });
    this.pendingStatus.set(null);
    this.notifications.show(`${employee.name} is now ${nextStatus.toLowerCase()}.`);
  }
}
