import { Injectable, signal, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../environments/environment';
import { Bus } from '../models/module2.models';
import { Seat } from '../models/module3.models';
import { BookingService } from './booking.service';

@Injectable({ providedIn: 'root' })
export class SeatSelectionService {
  private readonly bookingService = inject(BookingService);
  private readonly http = inject(HttpClient);
  readonly selectedSeatNumbers = signal<string[]>([]);

  async loadLayout(busId: number): Promise<Seat[]> {
    try {
      const response = await firstValueFrom(this.http.get<{ seats: Seat[] }>(
        `${environment.apiBaseUrl}/buses/${busId}/seats`,
      ));
      return response.seats ?? [];
    } catch {
      return [];
    }
  }

  createLayout(bus: Bus): Seat[] {
    const seats: Seat[] = [];
    let seatNumber = 1;
    for (let row = 1; seatNumber <= bus.totalSeats; row++) {
      for (let column = 1; column <= 4 && seatNumber <= bus.totalSeats; column++) {
        const number = String(seatNumber++);
        seats.push({
          seatNumber: number,
          status: this.isBooked(bus.id, number)
            ? 'Booked'
            : this.selectedSeatNumbers().includes(number)
              ? 'Selected'
              : 'Available',
          row,
          column,
        });
      }
    }
    return seats;
  }

  setSelectedSeats(seats: string[]): void {
    this.selectedSeatNumbers.set([...new Set(seats)]);
  }

  toggleSeat(bus: Bus, seatNumber: string, passengerCount: number): void {
    if (this.isBooked(bus.id, seatNumber)) return;
    if (this.selectedSeatNumbers().includes(seatNumber)) {
      this.selectedSeatNumbers.update((items) => items.filter((item) => item !== seatNumber));
      return;
    }
    if (this.selectedSeatNumbers().length < passengerCount) {
      this.selectedSeatNumbers.update((items) => [...items, seatNumber]);
    }
  }

  isBooked(busId: number, seatNumber: string): boolean {
    return this.bookingService.bookings()
      .some((booking) =>
        booking.status === 'Confirmed' &&
        booking.busId === busId &&
        booking.selectedSeats.includes(seatNumber),
      );
  }

  availableSeatCount(bus: Bus): number {
    const booked = new Set(
      this.bookingService.bookings()
        .filter((booking) => booking.status === 'Confirmed' && booking.busId === bus.id)
        .flatMap((booking) => booking.selectedSeats),
    );
    return Math.max(0, bus.totalSeats - booked.size);
  }

  isSelectionValid(bus: Bus, passengerCount: number): boolean {
    const selected = this.selectedSeatNumbers();
    return bus.status === 'Active'
      && selected.length > 0
      && selected.length === passengerCount
      && selected.every((seat) => !this.isBooked(bus.id, seat));
  }
}
