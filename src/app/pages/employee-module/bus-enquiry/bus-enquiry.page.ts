import { Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { BusType } from '../../../models/module2.models';
import { BusSearchResult } from '../../../models/module3.models';
import { BusEnquiryService } from '../../../services/bus-enquiry.service';
import { BusService } from '../../../services/bus.service';
import { PageHeaderComponent } from '../../../shared/page-header/page-header.component';

@Component({
  selector: 'app-bus-enquiry-page',
  imports: [CommonModule, ReactiveFormsModule, PageHeaderComponent],
  templateUrl: './bus-enquiry.page.html',
  styleUrl: './bus-enquiry.page.scss',
})
export class BusEnquiryPage {
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly enquiry = inject(BusEnquiryService);
  private readonly busService = inject(BusService);

  readonly searched = signal(false);
  readonly results = signal<BusSearchResult[]>([]);
  readonly typeFilter = signal('');
  readonly departureFilter = signal('');
  readonly maxPrice = signal<number | null>(null);
  readonly availableOnly = signal(false);
  readonly routeFilter = signal('');
  readonly sortKey = signal<'fare' | 'earliest' | 'latest' | 'seats'>('fare');

  readonly locations = computed(() => [
    ...new Set(
      this.busService.buses().flatMap((bus) => [
        bus.startingLocation,
        ...bus.intermediateStops.map((stop) => stop.stopName),
        bus.destinationLocation,
      ]),
    ),
  ].sort());

  readonly busTypes: readonly BusType[] = ['Express', 'Luxury', 'Volvo A/C', 'Volvo Non-A/C'];

  readonly form = this.fb.nonNullable.group({
    startingLocation: ['', Validators.required],
    destinationLocation: ['', Validators.required],
    travelDate: [this.today(), Validators.required],
    departureTime: [''],
  });

  constructor() {
    this.busService.loadAll();
  }

  readonly filteredResults = computed(() => {
    let records = this.results().filter((result) =>
      (!this.typeFilter() || result.bus.busType === this.typeFilter()) &&
      (!this.departureFilter() || result.bus.departureTime.startsWith(this.departureFilter())) &&
      (!this.routeFilter() || `${result.bus.startingLocation} ${result.bus.destinationLocation}`
        .toLowerCase().includes(this.routeFilter().toLowerCase())) &&
      (this.maxPrice() === null || result.baseFare === null || result.baseFare <= this.maxPrice()!) &&
      (!this.availableOnly() || result.availableSeats > 0),
    );

    return [...records].sort((a, b) => {
      if (this.sortKey() === 'earliest') return a.bus.departureTime.localeCompare(b.bus.departureTime);
      if (this.sortKey() === 'latest') return b.bus.departureTime.localeCompare(a.bus.departureTime);
      if (this.sortKey() === 'seats') return b.availableSeats - a.availableSeats;
      return (a.baseFare ?? Number.MAX_SAFE_INTEGER) - (b.baseFare ?? Number.MAX_SAFE_INTEGER);
    });
  });

  async search(): Promise<void> {
    this.form.markAllAsTouched();
    if (this.form.invalid) return;
    const value = this.form.getRawValue();
    if (value.startingLocation.trim().toLowerCase() === value.destinationLocation.trim().toLowerCase()) return;
    this.results.set(await this.enquiry.search(value));
    this.searched.set(true);
  }

  reset(): void {
    this.form.reset({
      startingLocation: '',
      destinationLocation: '',
      travelDate: this.today(),
      departureTime: '',
    });
    this.results.set([]);
    this.searched.set(false);
    this.typeFilter.set('');
    this.departureFilter.set('');
    this.maxPrice.set(null);
    this.availableOnly.set(false);
    this.routeFilter.set('');
  }

  resetFilters(): void {
    this.typeFilter.set('');
    this.departureFilter.set('');
    this.maxPrice.set(null);
    this.availableOnly.set(false);
    this.routeFilter.set('');
  }

  viewDetails(result: BusSearchResult): void {
    const value = this.form.getRawValue();
    void this.router.navigate(['/employee/buses', result.bus.id], {
      queryParams: {
        start: value.startingLocation,
        destination: value.destinationLocation,
        date: value.travelDate,
        scheduleId: result.scheduleId,
      },
    });
  }

  startBooking(result: BusSearchResult): void {
    const value = this.form.getRawValue();
    void this.router.navigate(['/employee/booking'], {
      queryParams: {
        busId: result.bus.id,
        scheduleId: result.scheduleId,
        start: value.startingLocation,
        destination: value.destinationLocation,
        date: value.travelDate,
        passengers: 1,
      },
    });
  }

  private today(): string {
    return new Date().toISOString().slice(0, 10);
  }
}
