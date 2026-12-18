import { inject, Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../environments/environment';
import { Booking, BookingPassenger, FareBreakdown, JourneyDetails } from '../models/module3.models';

@Injectable({ providedIn: 'root' })
export class BookingService {
  private readonly http = inject(HttpClient);
  readonly bookings = signal<Booking[]>([]);
  readonly draftJourney = signal<JourneyDetails | null>(null);
  readonly draftPassengers = signal<BookingPassenger[]>([]);
  readonly lastBooking = signal<Booking | null>(null);

  setDraft(journey: JourneyDetails, passengers: BookingPassenger[] = []): void {
    this.draftJourney.set(journey);
    this.draftPassengers.set(passengers);
  }

  async createBooking(
    journey: JourneyDetails,
    passengers: BookingPassenger[],
    fareBreakdown: FareBreakdown,
  ): Promise<Booking | null> {
    void fareBreakdown;
    try {
      const booking = await firstValueFrom(this.http.post<Booking>(
        `${environment.apiBaseUrl}/bookings`,
        {
          busId: journey.busId,
          startingLocation: journey.startingLocation,
          destinationLocation: journey.destinationLocation,
          travelDate: journey.travelDate,
          seatNumbers: passengers.map((passenger) => passenger.seatNumber),
          passengers,
        },
      ));
      this.bookings.update((items) => [...items.filter((item) => item.id !== booking.id), booking]);
      this.lastBooking.set(booking);
      this.draftJourney.set(null);
      this.draftPassengers.set([]);
      return booking;
    } catch {
      return null;
    }
  }

  loadById(id: number): void {
    this.http.get<Booking>(`${environment.apiBaseUrl}/bookings/${id}`).subscribe((booking) => {
      this.bookings.update((items) => [...items.filter((item) => item.id !== id), booking]);
      this.lastBooking.set(booking);
    });
  }

  getById(id: number): Booking | undefined {
    return this.bookings().find((booking) => booking.id === id);
  }

  getByReference(reference: string): Booking | undefined {
    return this.bookings().find((booking) =>
      booking.bookingReference.toLowerCase() === reference.trim().toLowerCase(),
    );
  }

  async findByReference(reference: string): Promise<Booking | null> {
    try {
      const booking = await firstValueFrom(this.http.get<Booking>(
        `${environment.apiBaseUrl}/bookings/reference/${encodeURIComponent(reference.trim())}`,
      ));
      this.bookings.update((items) => [...items.filter((item) => item.id !== booking.id), booking]);
      return booking;
    } catch {
      return null;
    }
  }

  markCancelled(id: number): void {
    this.loadById(id);
  }
}
