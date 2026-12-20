import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../environments/environment';
import { RefundSummary } from '../models/module3.models';
import { ApiCancellationPreview, mapRefund } from './api-map';

@Injectable({ providedIn: 'root' })
export class RefundService {
  private readonly http = inject(HttpClient);

  async calculate(bookingId: string): Promise<RefundSummary | null> {
    try {
      return mapRefund(await firstValueFrom(this.http.get<ApiCancellationPreview>(
        `${environment.apiBaseUrl}/bookings/${bookingId}/cancellation-preview`,
      )));
    } catch {
      return null;
    }
  }
}
