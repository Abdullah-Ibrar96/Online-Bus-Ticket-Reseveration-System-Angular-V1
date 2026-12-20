import { inject, Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../environments/environment';
import { CancellationRecord } from '../models/module3.models';
import { ApiCancellation, mapCancellation } from './api-map';
import { BookingService } from './booking.service';

@Injectable({ providedIn: 'root' })
export class CancellationService {
  private readonly http = inject(HttpClient);
  private readonly bookings = inject(BookingService);
  readonly cancellations = signal<CancellationRecord[]>([]);

  async cancel(bookingId: string): Promise<CancellationRecord | null> {
    try {
      const record = mapCancellation(
        await firstValueFrom(this.http.post<ApiCancellation>(`${environment.apiBaseUrl}/bookings/${bookingId}/cancel`, {})),
        this.bookings.getById(bookingId),
      );
      this.cancellations.update((items) => [...items.filter((item) => item.bookingId !== bookingId), record]);
      this.bookings.markCancelled(bookingId);
      return record;
    } catch {
      return null;
    }
  }

  async loadByBookingId(bookingId: string): Promise<CancellationRecord | null> {
    try {
      const record = mapCancellation(
        await firstValueFrom(this.http.get<ApiCancellation>(`${environment.apiBaseUrl}/cancellations/booking/${bookingId}`)),
        this.bookings.getById(bookingId),
      );
      this.cancellations.update((items) => [...items.filter((item) => item.bookingId !== bookingId), record]);
      return record;
    } catch {
      return null;
    }
  }

  getByBookingId(bookingId: string): CancellationRecord | undefined {
    return this.cancellations().find((record) => record.bookingId === bookingId);
  }
}
