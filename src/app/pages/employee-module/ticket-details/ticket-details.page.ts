import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Booking } from '../../../models/module3.models';
import { BookingService } from '../../../services/booking.service';
import { BusService } from '../../../services/bus.service';
import { PageHeaderComponent } from '../../../shared/page-header/page-header.component';

@Component({
  selector: 'app-ticket-details-page',
  imports: [CommonModule, RouterLink, PageHeaderComponent],
  templateUrl: './ticket-details.page.html',
  styleUrl: './ticket-details.page.scss',
})
export class TicketDetailsPage {
  private readonly route = inject(ActivatedRoute);
  private readonly bookings = inject(BookingService);
  private readonly buses = inject(BusService);

  readonly booking: Booking | undefined;

  constructor() {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.booking = this.bookings.getById(id);
  }

  get identificationCode(): string {
    return this.booking
      ? this.buses.getById(this.booking.busId)?.identificationCode ?? 'N/A'
      : 'N/A';
  }
}
