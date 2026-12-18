import { inject, Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { EmployeeAccount } from '../models/module2.models';

@Injectable({ providedIn: 'root' })
export class EmployeeService {
  private readonly http = inject(HttpClient);
  readonly employees = signal<EmployeeAccount[]>([]);

  loadAll(): void {
    this.http.get<EmployeeAccount[] | { items: EmployeeAccount[] }>(`${environment.apiBaseUrl}/employees`).subscribe((response) => {
      this.employees.set(Array.isArray(response) ? response : response.items ?? []);
    });
  }

  getById(id: number): EmployeeAccount | undefined {
    return this.employees().find((employee) => employee.employeeId === id);
  }

  isUsernameUnique(username: string, excludedId?: number): boolean {
    return !this.employees().some((employee) =>
      employee.employeeId !== excludedId &&
      employee.username.toLowerCase() === username.trim().toLowerCase(),
    );
  }

  generateCode(): string {
    return '';
  }

  create(employee: EmployeeAccount): EmployeeAccount {
    let created = employee;
    this.http.post<EmployeeAccount>(`${environment.apiBaseUrl}/employees`, employee).subscribe((response) => {
      created = response;
      this.employees.update((items) => [...items, response]);
    });
    return created;
  }

  update(id: number, changes: EmployeeAccount): void {
    this.http.put<EmployeeAccount>(`${environment.apiBaseUrl}/employees/${id}`, changes).subscribe((employee) => {
      this.employees.update((items) =>
        items.map((item) => item.employeeId === id ? employee : item),
      );
    });
  }
}
