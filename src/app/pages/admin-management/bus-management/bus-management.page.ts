import { Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormArray, FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Bus, BusStop, BusType } from '../../../models/module2.models';
import { BusService } from '../../../services/bus.service';
import { NotificationService } from '../../../services/notification.service';
import { SeatSelectionService } from '../../../services/seat-selection.service';
import { PageHeaderComponent } from '../../../shared/page-header/page-header.component';
import { StatusBadgeComponent } from '../../../shared/status-badge/status-badge.component';

@Component({
  selector: 'app-bus-management-page',
  imports: [CommonModule, ReactiveFormsModule, RouterLink, PageHeaderComponent, StatusBadgeComponent],
  templateUrl: './bus-management.page.html',
  styleUrl: './bus-management.page.scss',
})
export class BusManagementPage {
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly busService = inject(BusService);
  private readonly seatSelection = inject(SeatSelectionService);
  readonly notifications = inject(NotificationService);

  readonly busTypes: readonly BusType[] = ['Express', 'Luxury', 'Volvo A/C', 'Volvo Non-A/C'];
  readonly search = signal('');
  readonly typeFilter = signal('');
  readonly routeFilter = signal('');
  readonly statusFilter = signal('');
  readonly sortKey = signal<keyof Bus>('busNumber');
  readonly sortAscending = signal(true);
  readonly page = signal(1);
  readonly pageSize = 8;
  readonly selectedBus = signal<Bus | null>(null);
  readonly pendingDelete = signal<Bus | null>(null);
  readonly selectedBusSeatLayout = computed(() => {
    const bus = this.selectedBus();
    return bus ? this.seatSelection.createLayout(bus) : [];
  });

  readonly mode: 'list' | 'create' | 'edit';
  readonly editingId: string | null;

  readonly form = this.fb.nonNullable.group({
    busNumber: ['', Validators.required],
    name: [''],
    identificationCode: ['', [Validators.required, Validators.pattern(/^\d{5}$/)]],
    busType: ['Express' as BusType, Validators.required],
    status: ['Active' as 'Active' | 'Inactive', Validators.required],
    startingLocation: ['', Validators.required],
    destinationLocation: ['', Validators.required],
    distance: [0, [Validators.required, Validators.min(0.1)]],
    departureTime: ['', Validators.required],
    arrivalTime: ['', Validators.required],
    totalSeats: [0, [Validators.required, Validators.min(1)]],
    availableSeats: [0, [Validators.required, Validators.min(0)]],
    intermediateStops: this.fb.array([]),
  });

  readonly filteredBuses = computed(() => {
    const term = this.search().trim().toLowerCase();
    let records = this.busService.buses().filter((bus) =>
      (!term || bus.busNumber.toLowerCase().includes(term) || bus.identificationCode.includes(term)) &&
      (!this.typeFilter() || bus.busType === this.typeFilter()) &&
      (!this.statusFilter() || bus.status === this.statusFilter()) &&
      (!this.routeFilter() ||
        `${bus.startingLocation} ${bus.destinationLocation}`.toLowerCase().includes(this.routeFilter().toLowerCase())),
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

  readonly pagedBuses = computed(() => {
    const start = (this.page() - 1) * this.pageSize;
    return this.filteredBuses().slice(start, start + this.pageSize);
  });

  readonly pageCount = computed(() =>
    Math.max(1, Math.ceil(this.filteredBuses().length / this.pageSize)),
  );
  readonly pages = computed(() =>
    Array.from({ length: this.pageCount() }, (_, index) => index + 1),
  );

  constructor() {
    const segments = this.route.snapshot.url.map((segment) => segment.path);
    this.editingId = this.route.snapshot.paramMap.get('id');
    this.mode = segments.includes('create') ? 'create' : segments.includes('edit') ? 'edit' : 'list';

    void this.busService.loadAll().then(() => {
      if (this.mode === 'edit' && this.editingId) {
        const bus = this.busService.getById(this.editingId);
        if (bus) this.loadBus(bus);
        else void this.router.navigate(['/admin/buses']);
      } else if (this.mode === 'create') {
        this.addStop();
      }
    });
  }

  get stops(): FormArray {
    return this.form.controls.intermediateStops;
  }

  addStop(): void {
    this.stops.push(this.fb.group({
      stopName: ['', Validators.required],
      stopOrder: [this.stops.length + 1, [Validators.required, Validators.min(1)]],
      distanceFromStart: [null as number | null],
    }));
  }

  removeStop(index: number): void {
    this.stops.removeAt(index);
  }

  loadBus(bus: Bus): void {
    this.form.patchValue({
      busNumber: bus.busNumber,
      name: bus.name,
      identificationCode: bus.identificationCode,
      busType: bus.busType,
      status: bus.status,
      startingLocation: bus.startingLocation,
      destinationLocation: bus.destinationLocation,
      distance: bus.distance,
      departureTime: bus.departureTime,
      arrivalTime: bus.arrivalTime,
      totalSeats: bus.totalSeats,
      availableSeats: bus.availableSeats,
    });
    this.stops.clear();
    bus.intermediateStops.forEach((stop) => this.stops.push(this.fb.group({
      stopName: [stop.stopName, Validators.required],
      stopOrder: [stop.stopOrder, [Validators.required, Validators.min(1)]],
      distanceFromStart: [stop.distanceFromStart ?? null],
    })));
  }

  resetForm(): void {
    this.form.reset({
      busNumber: '', name: '', identificationCode: '', busType: 'Express',
      status: 'Active', startingLocation: '', destinationLocation: '', distance: 0,
      departureTime: '', arrivalTime: '', totalSeats: 0, availableSeats: 0,
    });
    this.stops.clear();
  }

  save(): void {
    this.form.markAllAsTouched();
    const value = this.form.getRawValue();
    if (this.form.invalid) return;
    if (value.startingLocation.trim().toLowerCase() === value.destinationLocation.trim().toLowerCase()) {
      this.notifications.show('Starting and destination locations must be different.', 'danger');
      return;
    }
    if (value.availableSeats > value.totalSeats) {
      this.notifications.show('Available seats cannot exceed total seats.', 'danger');
      return;
    }

    const bus: Omit<Bus, 'id'> = {
      busNumber: value.busNumber.trim(),
      name: value.name.trim(),
      identificationCode: value.identificationCode,
      busType: value.busType,
      status: value.status,
      startingLocation: value.startingLocation.trim(),
      destinationLocation: value.destinationLocation.trim(),
      distance: value.distance,
      departureTime: value.departureTime,
      arrivalTime: value.arrivalTime,
      totalSeats: value.totalSeats,
      availableSeats: value.availableSeats,
      intermediateStops: value.intermediateStops as BusStop[],
    };

    if (this.mode === 'edit' && this.editingId !== null) {
      this.busService.update(this.editingId, bus);
      this.notifications.show('Bus information updated successfully.');
    } else {
      this.busService.create(bus);
      this.notifications.show('Bus created successfully.');
    }
    void this.router.navigate(['/admin/buses']);
  }

  sort(key: keyof Bus): void {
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
    const bus = this.pendingDelete();
    if (!bus) return;
    this.busService.delete(bus.id);
    this.pendingDelete.set(null);
    this.notifications.show(`${bus.busNumber} was deleted.`);
  }

  deactivate(bus: Bus): void {
    this.busService.update(bus.id, { ...bus, status: bus.status === 'Active' ? 'Inactive' : 'Active' });
    this.notifications.show(`${bus.busNumber} is now ${bus.status === 'Active' ? 'inactive' : 'active'}.`);
  }
}
