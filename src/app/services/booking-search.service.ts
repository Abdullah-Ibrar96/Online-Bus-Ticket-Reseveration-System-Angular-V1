import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../environments/environment';
import { SearchFilters } from '../models/module3.models';
import { ApiBooking, mapBooking } from './api-map';
import { BookingService } from './booking.service';
import { BusService } from './bus.service';

export interface BookingSearchResult {
  booking: ReturnType<typeof mapBooking>;
  customerName: string;
  customerAge: number;
  seatNumber: string;
}

@Injectable({ providedIn: 'root' })
export class BookingSearchService {
  private readonly http = inject(HttpClient);
  private readonly bookings = inject(BookingService);
  private readonly buses = inject(BusService);

  async search(filters: SearchFilters): Promise<BookingSearchResult[]> {
    let params = new HttpParams();
    const route = filters.startingLocation || filters.destinationLocation;
    if (route) params = params.set('route', route);
    if (filters.customerName) params = params.set('customer', filters.customerName);
    if (filters.customerAge !== null && filters.customerAge !== undefined && String(filters.customerAge) !== '') {
      params = params.set('age', String(filters.customerAge));
    }
    if (filters.travelDate) params = params.set('date', filters.travelDate);
    if (filters.departureTime) {
      params = params.set('time', filters.departureTime.length === 5 ? `${filters.departureTime}:00` : filters.departureTime);
    }
    if (filters.busNumber) params = params.set('busNumber', filters.busNumber);
    if (filters.status) params = params.set('status', filters.status.toLowerCase());

    const response = await firstValueFrom(this.http.get<ApiBooking[]>(
      `${environment.apiBaseUrl}/bookings/search`,
      { params },
    ));
    return response.map((api) => {
      const booking = mapBooking(api, this.buses.getById(api.busId));
      this.bookings.getById(booking.id);
      return {
        booking,
        customerName: api.passengers[0]?.passengerName ?? '',
        customerAge: api.passengers[0]?.age ?? 0,
        seatNumber: api.passengers[0]?.seatNumber ?? '',
      };
    });
  }
}
