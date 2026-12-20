import { Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { BookingSearchResult, BookingSearchService } from '../../../services/booking-search.service';
import { BusService } from '../../../services/bus.service';
import { PageHeaderComponent } from '../../../shared/page-header/page-header.component';

@Component({
  selector: 'app-search-records-page',
  imports: [CommonModule, ReactiveFormsModule, RouterLink, PageHeaderComponent],
  templateUrl: './search-records.page.html',
  styleUrl: './search-records.page.scss',
})
export class SearchRecordsPage {
  private readonly fb = inject(FormBuilder);
  private readonly searchService = inject(BookingSearchService);
  private readonly buses = inject(BusService);

  readonly searched = signal(false);
  readonly sortKey = signal<'reference' | 'customer' | 'date' | 'fare'>('date');
  readonly page = signal(1);
  readonly pageSize = 8;
  readonly results = signal<BookingSearchResult[]>([]);

  readonly form = this.fb.nonNullable.group({
    startingLocation: [''],
    destinationLocation: [''],
    customerName: [''],
    customerAge: [null as number | null],
    travelDate: [''],
    departureTime: [''],
    busNumber: [''],
    status: ['' as '' | 'Confirmed' | 'Cancelled'],
  });

  readonly locations = computed(() => [
    ...new Set(
      this.buses.buses().flatMap((bus) => [
        bus.startingLocation,
        ...bus.intermediateStops.map((stop) => stop.stopName),
        bus.destinationLocation,
      ]),
    ),
  ].sort());

  readonly sortedResults = computed(() => {
    const records = [...this.results()];
    return records.sort((a, b) => {
      if (this.sortKey() === 'customer') return a.customerName.localeCompare(b.customerName);
      if (this.sortKey() === 'fare') return b.booking.totalAmount - a.booking.totalAmount;
      if (this.sortKey() === 'reference') return a.booking.bookingReference.localeCompare(b.booking.bookingReference);
      return b.booking.journey.travelDate.localeCompare(a.booking.journey.travelDate);
    });
  });

  readonly pageCount = computed(() => Math.max(1, Math.ceil(this.sortedResults().length / this.pageSize)));
  readonly pagedResults = computed(() => {
    const start = (this.page() - 1) * this.pageSize;
    return this.sortedResults().slice(start, start + this.pageSize);
  });

  async search(): Promise<void> {
    this.results.set(await this.searchService.search(this.form.getRawValue()));
    this.searched.set(true);
    this.page.set(1);
  }

  reset(): void {
    this.form.reset({
      startingLocation: '',
      destinationLocation: '',
      customerName: '',
      customerAge: null,
      travelDate: '',
      departureTime: '',
      busNumber: '',
      status: '',
    });
    this.results.set([]);
    this.searched.set(false);
  }

  clearFilters(): void {
    this.reset();
  }

  changePage(page: number): void {
    if (page >= 1 && page <= this.pageCount()) this.page.set(page);
  }
}
