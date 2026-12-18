import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../environments/environment';
import { Booking, SearchFilters } from '../models/module3.models';
import { BookingService } from './booking.service';

export interface BookingSearchResult {
  booking: Booking;
  customerName: string;
  customerAge: number;
  seatNumber: string;
}

@Injectable({ providedIn: 'root' })
export class BookingSearchService {
  private readonly http = inject(HttpClient);

  async search(filters: SearchFilters): Promise<BookingSearchResult[]> {
    let params = new HttpParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== '' && value !== null) params = params.set(key, String(value));
    });
    const response = await firstValueFrom(this.http.get<
      BookingSearchResult[] | { items: BookingSearchResult[] }
    >(`${environment.apiBaseUrl}/bookings/search`, { params }));
    return Array.isArray(response) ? response : response.items ?? [];
  }
}
