import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { environment } from '../../../../environments/environment';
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
  private readonly http = inject(HttpClient);

  readonly booking = signal<Booking | undefined>(undefined);

  constructor() {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.http.get<Booking>(`${environment.apiBaseUrl}/bookings/${id}`).subscribe({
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
}
