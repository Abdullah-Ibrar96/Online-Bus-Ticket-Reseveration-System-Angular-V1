import { Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { BusType, Price } from '../../../models/module2.models';
import { PricingService } from '../../../services/pricing.service';
import { NotificationService } from '../../../services/notification.service';
import { PageHeaderComponent } from '../../../shared/page-header/page-header.component';
import { StatusBadgeComponent } from '../../../shared/status-badge/status-badge.component';

@Component({
  selector: 'app-pricing-management-page',
  imports: [CommonModule, ReactiveFormsModule, RouterLink, PageHeaderComponent, StatusBadgeComponent],
  templateUrl: './pricing-management.page.html',
  styleUrl: './pricing-management.page.scss',
})
export class PricingManagementPage {
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly pricingService = inject(PricingService);
  readonly notifications = inject(NotificationService);

  readonly busTypes: readonly BusType[] = ['Express', 'Luxury', 'Volvo A/C', 'Volvo Non-A/C'];
  readonly search = signal('');
  readonly typeFilter = signal('');
  readonly statusFilter = signal('');
  readonly sortKey = signal<keyof Price>('startingLocation');
  readonly sortAscending = signal(true);
  readonly page = signal(1);
  readonly pageSize = 8;
  readonly selectedPrice = signal<Price | null>(null);
  readonly pendingDelete = signal<Price | null>(null);
  readonly previewAge = signal(30);
  readonly mode: 'list' | 'create' | 'edit';
  readonly editingId: number | null;

  readonly form = this.fb.nonNullable.group({
    startingLocation: ['', Validators.required],
    destinationLocation: ['', Validators.required],
    distance: [0, [Validators.required, Validators.min(0.1)]],
    busType: ['Express' as BusType, Validators.required],
    baseFare: [0, [Validators.required, Validators.min(0)]],
    taxPercentage: [0, [Validators.required, Validators.min(0), Validators.max(100)]],
    additionalCharges: [0, [Validators.required, Validators.min(0)]],
    status: ['Active' as 'Active' | 'Inactive', Validators.required],
  });

  readonly farePreview = signal(this.pricingService.calculateFare(0, 0, 0, 30));

  readonly filteredPrices = computed(() => {
    const term = this.search().trim().toLowerCase();
    let records = this.pricingService.prices().filter((price) =>
      (!term ||
        price.startingLocation.toLowerCase().includes(term) ||
        price.destinationLocation.toLowerCase().includes(term)) &&
      (!this.typeFilter() || price.busType === this.typeFilter()) &&
      (!this.statusFilter() || price.status === this.statusFilter()),
    );
    const key = this.sortKey();
    records = [...records].sort((a, b) => {
      const left = a[key];
      const right = b[key];
      const result = typeof left === 'number' && typeof right === 'number'
        ? left - right
        : String(left).localeCompare(String(right));
      return this.sortAscending() ? result : -result;
    });
    return records;
  });

  readonly pagedPrices = computed(() => {
    const start = (this.page() - 1) * this.pageSize;
    return this.filteredPrices().slice(start, start + this.pageSize);
  });

  readonly pageCount = computed(() =>
    Math.max(1, Math.ceil(this.filteredPrices().length / this.pageSize)),
  );
  readonly pages = computed(() =>
    Array.from({ length: this.pageCount() }, (_, index) => index + 1),
  );

  constructor() {
    this.pricingService.loadAll();
    const segments = this.route.snapshot.url.map((segment) => segment.path);
    this.editingId = this.route.snapshot.paramMap.get('id')
      ? Number(this.route.snapshot.paramMap.get('id'))
      : null;
    this.mode = segments.includes('create') ? 'create'
      : segments.includes('edit') ? 'edit'
      : 'list';

    if (this.mode === 'edit' && this.editingId !== null) {
      const price = this.pricingService.getById(this.editingId);
      if (price) {
        this.form.patchValue({
          startingLocation: price.startingLocation,
          destinationLocation: price.destinationLocation,
          distance: price.distance,
          busType: price.busType,
          baseFare: price.baseFare,
          taxPercentage: price.taxPercentage,
          additionalCharges: price.additionalCharges,
          status: price.status,
        });
      } else void this.router.navigate(['/admin/pricing']);
    }
    this.form.valueChanges.subscribe(() => this.refreshFarePreview());
    this.refreshFarePreview();
  }

  refreshFarePreview(): void {
    const value = this.form.getRawValue();
    this.farePreview.set(this.pricingService.calculateFare(
      Number(value.baseFare) || 0,
      Number(value.taxPercentage) || 0,
      Number(value.additionalCharges) || 0,
      this.previewAge(),
    ));
  }

  resetForm(): void {
    this.form.reset({
      startingLocation: '', destinationLocation: '', distance: 0,
      busType: 'Express', baseFare: 0, taxPercentage: 0,
      additionalCharges: 0, status: 'Active',
    });
    this.previewAge.set(30);
  }

  save(): void {
    this.form.markAllAsTouched();
    const value = this.form.getRawValue();
    if (this.form.invalid) return;
    if (value.startingLocation.trim().toLowerCase() === value.destinationLocation.trim().toLowerCase()) {
      this.notifications.show('Starting and destination locations must be different.', 'danger');
      return;
    }
    const price: Omit<Price, 'id'> = {
      startingLocation: value.startingLocation.trim(),
      destinationLocation: value.destinationLocation.trim(),
      distance: value.distance,
      busType: value.busType,
      baseFare: value.baseFare,
      taxPercentage: value.taxPercentage,
      additionalCharges: value.additionalCharges,
      status: value.status,
    };
    if (this.mode === 'edit' && this.editingId !== null) {
      this.pricingService.update(this.editingId, price);
      this.notifications.show('Pricing information updated successfully.');
    } else {
      this.pricingService.create(price);
      this.notifications.show('Pricing record created successfully.');
    }
    void this.router.navigate(['/admin/pricing']);
  }

  sort(key: keyof Price): void {
    if (this.sortKey() === key) this.sortAscending.update((value) => !value);
    else {
      this.sortKey.set(key);
      this.sortAscending.set(true);
    }
  }

  changePage(page: number): void {
    if (page >= 1 && page <= this.pageCount()) this.page.set(page);
  }

  confirmDelete(): void {
    const price = this.pendingDelete();
    if (!price) return;
    this.pricingService.delete(price.id);
    this.pendingDelete.set(null);
    this.notifications.show(`Price record ${price.id} was deleted.`);
  }

  deactivate(price: Price): void {
    const nextStatus = price.status === 'Active' ? 'Inactive' : 'Active';
    this.pricingService.update(price.id, { ...price, status: nextStatus });
    this.notifications.show(`Price record ${price.id} is now ${nextStatus.toLowerCase()}.`);
  }
}
