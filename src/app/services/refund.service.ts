import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../environments/environment';
import { RefundSummary } from '../models/module3.models';

@Injectable({ providedIn: 'root' })
export class RefundService {
  private readonly http = inject(HttpClient);

  async calculate(bookingId: number): Promise<RefundSummary | null> {
    try {
      return await firstValueFrom(this.http.get<RefundSummary>(
        `${environment.apiBaseUrl}/bookings/${bookingId}/cancellation-preview`,
      ));
    } catch {
      return null;
    }
  }
}
