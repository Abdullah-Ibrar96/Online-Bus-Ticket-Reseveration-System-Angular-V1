import { inject, Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../environments/environment';
import { Booking, BookingPassenger, FareBreakdown, JourneyDetails } from '../models/module3.models';
import { ApiBooking, ApiTicket, mapBooking, mapTicket } from './api-map';
import { BusService } from './bus.service';

@Injectable({ providedIn: 'root' })
export class BookingService {
  private readonly http = inject(HttpClient);
  private readonly buses = inject(BusService);
  private readonly baseUrl = `${environment.apiBaseUrl}/bookings`;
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
    if (!journey.scheduleId) return null;
    const contact = passengers.find((passenger) => passenger.contactNumber.trim())?.contactNumber.trim() ?? '';
    try {
      const api = await firstValueFrom(this.http.post<ApiBooking>(this.baseUrl, {
        busScheduleId: journey.scheduleId,
        startingLocation: journey.startingLocation,
        destinationLocation: journey.destinationLocation,
        passengers: passengers.map((passenger) => ({
          passengerName: passenger.name,
          age: passenger.age,
          seatNumber: passenger.seatNumber,
          contactNumber: passenger.contactNumber.trim() || contact,
          email: passenger.email.trim() ? passenger.email.trim() : null,
        })),
      }));
      const booking = await this.remember(api, journey);
      this.lastBooking.set(booking);
      this.draftJourney.set(null);
      this.draftPassengers.set([]);
      return booking;
    } catch {
      return null;
    }
  }

  async fetchById(id: string): Promise<Booking | null> {
    try {
      return await this.remember(await firstValueFrom(this.http.get<ApiBooking>(`${this.baseUrl}/${id}`)));
    } catch {
      return null;
    }
  }

  async fetchTicket(id: string): Promise<Booking | null> {
    try {
      const booking = mapTicket(await firstValueFrom(this.http.get<ApiTicket>(`${environment.apiBaseUrl}/tickets/${id}`)));
      this.bookings.update((items) => [...items.filter((item) => item.id !== booking.id), booking]);
      this.lastBooking.set(booking);
      return booking;
    } catch {
      return null;
    }
  }

  loadById(id: string): void {
    void this.fetchById(id);
  }

  getById(id: string): Booking | undefined {
    return this.bookings().find((booking) => booking.id === id);
  }

  getByReference(reference: string): Booking | undefined {
    return this.bookings().find((booking) =>
      booking.bookingReference.toLowerCase() === reference.trim().toLowerCase(),
    );
  }

  async findByReference(reference: string): Promise<Booking | null> {
    try {
      return await this.remember(await firstValueFrom(this.http.get<ApiBooking>(
        `${this.baseUrl}/reference/${encodeURIComponent(reference.trim())}`,
      )));
    } catch {
      return null;
    }
  }

  markCancelled(id: string): void {
    this.loadById(id);
  }

  private async remember(api: ApiBooking, journey?: JourneyDetails): Promise<Booking> {
    let bus = this.buses.getById(api.busId) ?? null;
    if (!bus) bus = await this.buses.fetchById(api.busId);
    const booking = mapBooking({
      ...api,
      busNumber: api.busNumber || journey?.busNumber,
      busType: api.busType || journey?.busType,
    }, bus);
    this.bookings.update((items) => [...items.filter((item) => item.id !== booking.id), booking]);
    this.lastBooking.set(booking);
    return booking;
  }
}
