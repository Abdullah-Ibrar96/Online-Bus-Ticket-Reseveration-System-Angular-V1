import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { environment } from '../../../../environments/environment';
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
  private readonly http = inject(HttpClient);

  readonly bus = signal<Bus | undefined>(undefined);
  readonly start: string;
  readonly destination: string;
  readonly date: string;
  readonly availableSeats = signal(0);
  readonly applicablePrice = this.pricing.findApplicablePrice(
    'Express',
    '',
    '',
  );

  constructor() {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.http.get<Bus>(`${environment.apiBaseUrl}/buses/${id}`).subscribe({
      next: (bus) => {
        this.bus.set(bus);
        this.availableSeats.set(this.seats.availableSeatCount(bus));
      },
      error: () => this.bus.set(undefined),
    });
    const immediate = this.busService.getById(id);
    if (immediate) this.bus.set(immediate);
    this.start = this.route.snapshot.queryParamMap.get('start') ?? immediate?.startingLocation ?? '';
    this.destination = this.route.snapshot.queryParamMap.get('destination') ?? immediate?.destinationLocation ?? '';
    this.date = this.route.snapshot.queryParamMap.get('date') ?? new Date().toISOString().slice(0, 10);
    this.availableSeats.set(immediate ? this.seats.availableSeatCount(immediate) : 0);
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
        start: this.start,
        destination: this.destination,
        date: this.date,
        passengers: 1,
      },
    });
  }
}
