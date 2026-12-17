import { Component, inject } from '@angular/core';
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

  readonly bus: Bus | undefined;
  readonly start: string;
  readonly destination: string;
  readonly date: string;
  readonly availableSeats: number;
  readonly applicablePrice = this.pricing.findApplicablePrice(
    'Express',
    '',
    '',
  );

  constructor() {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.bus = this.busService.getById(id);
    this.start = this.route.snapshot.queryParamMap.get('start') ?? this.bus?.startingLocation ?? '';
    this.destination = this.route.snapshot.queryParamMap.get('destination') ?? this.bus?.destinationLocation ?? '';
    this.date = this.route.snapshot.queryParamMap.get('date') ?? new Date().toISOString().slice(0, 10);
    this.availableSeats = this.bus ? this.seats.availableSeatCount(this.bus) : 0;
  }

  get price() {
    return this.bus
      ? this.pricing.findApplicablePrice(this.bus.busType, this.start, this.destination)
      : undefined;
  }

  proceed(): void {
    if (!this.bus) return;
    void this.router.navigate(['/employee/booking'], {
      queryParams: {
        busId: this.bus.id,
        start: this.start,
        destination: this.destination,
        date: this.date,
        passengers: 1,
      },
    });
  }
}
