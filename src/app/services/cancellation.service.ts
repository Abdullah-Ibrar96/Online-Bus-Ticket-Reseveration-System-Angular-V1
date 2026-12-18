import { inject, Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../environments/environment';
import { CancellationRecord } from '../models/module3.models';

@Injectable({ providedIn: 'root' })
export class CancellationService {
  private readonly http = inject(HttpClient);
  readonly cancellations = signal<CancellationRecord[]>([]);

  async cancel(bookingId: number): Promise<CancellationRecord | null> {
    try {
      const record = await firstValueFrom(this.http.post<CancellationRecord>(
        `${environment.apiBaseUrl}/bookings/${bookingId}/cancel`,
        {},
      ));
      this.cancellations.update((items) => [...items.filter((item) => item.bookingId !== bookingId), record]);
      return record;
    } catch {
      return null;
    }
  }

  async loadByBookingId(bookingId: number): Promise<CancellationRecord | null> {
    try {
      const record = await firstValueFrom(this.http.get<CancellationRecord>(
        `${environment.apiBaseUrl}/cancellations/booking/${bookingId}`,
      ));
      this.cancellations.update((items) => [...items.filter((item) => item.bookingId !== bookingId), record]);
      return record;
    } catch {
      return null;
    }
  }

  getByBookingId(bookingId: number): CancellationRecord | undefined {
    return this.cancellations().find((record) => record.bookingId === bookingId);
  }
}
