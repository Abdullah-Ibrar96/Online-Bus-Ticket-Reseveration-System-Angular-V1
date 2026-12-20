import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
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
  readonly booking = signal<Booking | undefined>(undefined);

  constructor() {
    const id = this.route.snapshot.paramMap.get('id') ?? '';
    const immediate = this.bookingService.bookings().find((item) => item.id === id);
    if (immediate) this.booking.set(immediate);
    void this.bookingService.fetchById(id).then((booking) => this.booking.set(booking ?? undefined));
  }
}
