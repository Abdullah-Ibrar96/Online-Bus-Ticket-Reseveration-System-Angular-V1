import { Injectable, inject } from '@angular/core';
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
  private readonly bookings = inject(BookingService);

  search(filters: SearchFilters): BookingSearchResult[] {
    const results: BookingSearchResult[] = [];
    for (const booking of this.bookings.bookings()) {
      for (const passenger of booking.passengers) {
        const matches =
          (!filters.startingLocation || booking.journey.startingLocation.toLowerCase().includes(filters.startingLocation.trim().toLowerCase())) &&
          (!filters.destinationLocation || booking.journey.destinationLocation.toLowerCase().includes(filters.destinationLocation.trim().toLowerCase())) &&
          (!filters.customerName || passenger.name.toLowerCase().includes(filters.customerName.trim().toLowerCase())) &&
          (filters.customerAge === null || passenger.age === filters.customerAge) &&
          (!filters.travelDate || booking.journey.travelDate === filters.travelDate) &&
          (!filters.departureTime || booking.journey.departureTime === filters.departureTime) &&
          (!filters.busNumber || booking.journey.busNumber.toLowerCase().includes(filters.busNumber.trim().toLowerCase())) &&
          (!filters.status || booking.status === filters.status);
        if (matches) {
          results.push({
            booking,
            customerName: passenger.name,
            customerAge: passenger.age,
            seatNumber: passenger.seatNumber,
          });
        }
      }
    }
    return results;
  }
}
