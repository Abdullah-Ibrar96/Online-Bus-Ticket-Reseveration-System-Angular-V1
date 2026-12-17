import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Booking } from '../../../models/module3.models';
import { BookingService } from '../../../services/booking.service';
import { BusService } from '../../../services/bus.service';

@Component({
  selector: 'app-print-ticket-page',
  imports: [CommonModule, RouterLink],
  templateUrl: './print-ticket.page.html',
  styleUrl: './print-ticket.page.scss',
})
export class PrintTicketPage {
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

  printTicket(): void {
    window.print();
  }
}
