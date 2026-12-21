import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Bus } from '../../../models/module2.models';
import { BusService } from '../../../services/bus.service';
import { PricingService } from '../../../services/pricing.service';
import { SeatSelectionService } from '../../../services/seat-selection.service';
import { PageHeaderComponent } from '../../../shared/page-header/page-header.component';

@Component({
  selector: 'app-bus-details-page',
  imports: [CommonModule, RouterLink, PageHeaderComponent],
  templateUrl: './bus-details.page.html',
  styleUrl: './bus-details.page.scss',
})
export class BusDetailsPage {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly busService = inject(BusService);
  private readonly pricing = inject(PricingService);
  private readonly seats = inject(SeatSelectionService);
  private readonly scheduleId: string | null;

  readonly bus = signal<Bus | undefined>(undefined);
  readonly start: string;
  readonly destination: string;
  readonly date: string;
  readonly availableSeats = signal(0);
  readonly seatAvailabilityLoading = signal(true);
  readonly seatAvailabilityError = signal('');

  constructor() {
    const id = this.route.snapshot.paramMap.get('id') ?? '';
    this.scheduleId = this.route.snapshot.queryParamMap.get('scheduleId');
    const immediate = this.busService.getById(id);
    if (immediate) this.bus.set(immediate);
    this.start = this.route.snapshot.queryParamMap.get('start') ?? immediate?.startingLocation ?? '';
    this.destination = this.route.snapshot.queryParamMap.get('destination') ?? immediate?.destinationLocation ?? '';
    this.date = this.route.snapshot.queryParamMap.get('date') ?? new Date().toISOString().slice(0, 10);
    if (this.scheduleId) this.seats.scheduleId.set(this.scheduleId);
    void this.pricing.loadAll();
    void this.refreshSeatAvailability(id);
    void this.busService.fetchById(id).then((bus) => {
      if (!bus) return;
      this.bus.set(bus);
    });
  }

  async refreshSeatAvailability(busId = this.route.snapshot.paramMap.get('id') ?? ''): Promise<void> {
    this.seatAvailabilityLoading.set(true);
    this.seatAvailabilityError.set('');
    try {
      const layout = await this.seats.loadLayout(busId, this.date);
      this.availableSeats.set(layout.filter((seat) =>
        seat.status === 'Available' || seat.status === 'Selected',
      ).length);
      if (!layout.length) this.seatAvailabilityError.set('No seat layout is available for this trip.');
    } catch {
      this.availableSeats.set(0);
      this.seatAvailabilityError.set('Unable to load seat availability. Please retry.');
    } finally {
      this.seatAvailabilityLoading.set(false);
    }
  }

  get price() {
    const bus = this.bus();
    return bus
      ? this.pricing.findApplicablePrice(bus.busType, this.start, this.destination)
      : undefined;
  }

  proceed(): void {
    const bus = this.bus();
    if (!bus) return;
    void this.router.navigate(['/employee/booking'], {
      queryParams: {
        busId: bus.id,
        scheduleId: this.scheduleId,
        start: this.start,
        destination: this.destination,
        date: this.date,
        passengers: 1,
      },
    });
  }
}
