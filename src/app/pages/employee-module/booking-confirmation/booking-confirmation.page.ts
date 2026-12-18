import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { environment } from '../../../../environments/environment';
import { Booking } from '../../../models/module3.models';
import { BookingService } from '../../../services/booking.service';
import { PageHeaderComponent } from '../../../shared/page-header/page-header.component';

@Component({
  selector: 'app-booking-confirmation-page',
  imports: [CommonModule, RouterLink, PageHeaderComponent],
  templateUrl: './booking-confirmation.page.html',
  styleUrl: './booking-confirmation.page.scss',
})
export class BookingConfirmationPage {
  private readonly route = inject(ActivatedRoute);
  private readonly bookingService = inject(BookingService);
  private readonly http = inject(HttpClient);
  readonly booking = signal<Booking | undefined>(undefined);

  constructor() {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.bookingService.loadById(id);
    const immediate = this.bookingService.bookings().find((item) => item.id === id);
    if (immediate) this.booking.set(immediate);
    this.http.get<Booking>(`${environment.apiBaseUrl}/bookings/${id}`).subscribe({
      next: (booking) => this.booking.set(booking),
      error: () => this.booking.set(undefined),
    });
  }
}
