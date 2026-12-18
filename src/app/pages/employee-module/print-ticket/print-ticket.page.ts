import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { environment } from '../../../../environments/environment';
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
  private readonly http = inject(HttpClient);
  readonly booking = signal<Booking | undefined>(undefined);

  constructor() {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.http.get<Booking>(`${environment.apiBaseUrl}/tickets/${id}`).subscribe({
      next: (booking) => this.booking.set(booking),
      error: () => this.booking.set(undefined),
    });
  }

  get identificationCode(): string {
    const booking = this.booking();
    return booking
      ? this.buses.getById(booking.busId)?.identificationCode ?? 'N/A'
      : 'N/A';
  }

  printTicket(): void {
    window.print();
  }
}
