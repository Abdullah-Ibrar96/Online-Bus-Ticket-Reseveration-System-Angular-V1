import { Injectable, inject, signal } from '@angular/core';
import { AuthService } from './auth.service';
import { Booking, BookingPassenger, FareBreakdown, JourneyDetails } from '../models/module3.models';

@Injectable({ providedIn: 'root' })
export class BookingService {
  private readonly auth = inject(AuthService);
  readonly bookings = signal<Booking[]>([]);
  readonly draftJourney = signal<JourneyDetails | null>(null);
  readonly draftPassengers = signal<BookingPassenger[]>([]);
  readonly lastBooking = signal<Booking | null>(null);

  setDraft(journey: JourneyDetails, passengers: BookingPassenger[] = []): void {
    this.draftJourney.set(journey);
    this.draftPassengers.set(passengers);
  }

  createBooking(
    journey: JourneyDetails,
    passengers: BookingPassenger[],
    fareBreakdown: FareBreakdown,
  ): Booking | null {
    const selectedSeats = passengers.map((passenger) => passenger.seatNumber);
    if (passengers.length !== selectedSeats.length || selectedSeats.length === 0) return null;
    if (new Set(selectedSeats).size !== selectedSeats.length) return null;

    const alreadyBooked = this.bookings().some((booking) =>
      booking.status === 'Confirmed' &&
      booking.busId === journey.busId &&
      booking.selectedSeats.some((seat) => selectedSeats.includes(seat)),
    );
    if (alreadyBooked) return null;

    const booking: Booking = {
      id: Math.max(0, ...this.bookings().map((item) => item.id)) + 1,
      bookingReference: `SRC-${new Date().getFullYear()}-${String(Math.floor(100000 + Math.random() * 900000))}`,
      busId: journey.busId,
      journey,
      passengers,
      selectedSeats,
      fareBreakdown,
      totalAmount: fareBreakdown.grandTotal,
      status: 'Confirmed',
      createdDate: new Date().toISOString(),
      employeeId: this.auth.currentUser()?.id ?? 'employee',
    };
    this.bookings.update((items) => [...items, booking]);
    this.lastBooking.set(booking);
    this.draftJourney.set(null);
    this.draftPassengers.set([]);
    return booking;
  }

  getById(id: number): Booking | undefined {
    return this.bookings().find((booking) => booking.id === id);
  }

  getByReference(reference: string): Booking | undefined {
    const normalized = reference.trim().toLowerCase();
    return this.bookings().find((booking) =>
      booking.bookingReference.toLowerCase() === normalized,
    );
  }

  markCancelled(id: number): Booking | null {
    const booking = this.getById(id);
    if (!booking || booking.status !== 'Confirmed') return null;
    const cancelled = { ...booking, status: 'Cancelled' as const };
    this.bookings.update((items) =>
      items.map((item) => item.id === id ? cancelled : item),
    );
    this.lastBooking.set(cancelled);
    return cancelled;
  }
}
