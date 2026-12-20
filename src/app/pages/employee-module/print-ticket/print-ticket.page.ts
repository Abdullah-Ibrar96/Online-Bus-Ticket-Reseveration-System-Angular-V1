import { Component, inject, signal } from '@angular/core';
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
  readonly booking = signal<Booking | undefined>(undefined);

  constructor() {
    const id = this.route.snapshot.paramMap.get('id') ?? '';
    void this.bookings.fetchTicket(id).then((booking) => this.booking.set(booking ?? undefined));
  }

  get identificationCode(): string {
    const booking = this.booking();
    return booking?.identificationCode
      ?? (booking ? this.buses.getById(booking.busId)?.identificationCode : undefined)
      ?? 'N/A';
  }

  printTicket(): void {
    window.print();
  }
}
