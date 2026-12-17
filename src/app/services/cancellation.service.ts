import { Injectable, inject, signal } from '@angular/core';
import { CancellationRecord } from '../models/module3.models';
import { BookingService } from './booking.service';
import { RefundService } from './refund.service';

@Injectable({ providedIn: 'root' })
export class CancellationService {
  private readonly bookings = inject(BookingService);
  private readonly refunds = inject(RefundService);
  readonly cancellations = signal<CancellationRecord[]>([]);

  cancel(bookingId: number, cancellationDate = new Date().toISOString().slice(0, 10)): CancellationRecord | null {
    const booking = this.bookings.getById(bookingId);
    if (!booking || booking.status !== 'Confirmed') return null;
    const refund = this.refunds.calculate(booking.totalAmount, booking.journey.travelDate, cancellationDate);
    if (!refund.eligible) return null;

    const cancelled = this.bookings.markCancelled(booking.id);
    if (!cancelled) return null;

    const record: CancellationRecord = {
      id: this.cancellations().length + 1,
      cancellationReference: `CAN-${new Date().getFullYear()}-${String(100000 + this.cancellations().length).padStart(6, '0')}`,
      bookingId: booking.id,
      bookingReference: booking.bookingReference,
      customerName: booking.passengers.map((passenger) => passenger.name).join(', '),
      cancellationDate,
      originalAmount: booking.totalAmount,
      deductionPercentage: refund.deductionPercentage,
      deductionAmount: refund.deductionAmount,
      refundAmount: refund.refundAmount,
      status: 'Cancelled',
    };
    this.cancellations.update((items) => [...items, record]);
    return record;
  }

  getByBookingId(bookingId: number): CancellationRecord | undefined {
    return this.cancellations().find((record) => record.bookingId === bookingId);
  }
}
