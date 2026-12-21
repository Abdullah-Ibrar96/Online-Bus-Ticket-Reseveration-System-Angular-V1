import { Injectable, signal, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../environments/environment';
import { Bus } from '../models/module2.models';
import { Seat } from '../models/module3.models';
import { ApiSeatAvailability, mapSeats } from './api-map';

@Injectable({ providedIn: 'root' })
export class SeatSelectionService {
  private readonly http = inject(HttpClient);
  readonly selectedSeatNumbers = signal<string[]>([]);
  readonly scheduleId = signal<string | null>(null);
  readonly availableSeatNumbers = signal<string[]>([]);

  async loadLayout(busId: string, travelDate?: string): Promise<Seat[]> {
    try {
      let params = new HttpParams();
      if (travelDate) params = params.set('travelDate', travelDate);
      const response = await firstValueFrom(this.http.get<ApiSeatAvailability>(
        `${environment.apiBaseUrl}/buses/${busId}/seats`,
        { params },
      ));
      if (response.scheduleId) this.scheduleId.set(response.scheduleId);
      const seats = mapSeats(response, this.selectedSeatNumbers());
      this.availableSeatNumbers.set(
        seats.filter((seat) => seat.status === 'Available' || seat.status === 'Selected')
          .map((seat) => seat.seatNumber),
      );
      return seats;
    } catch {
      this.availableSeatNumbers.set([]);
      throw new Error('Unable to load seat availability.');
    }
  }

  createLayout(bus: Bus): Seat[] {
    const seats: Seat[] = [];
    let seatNumber = 1;
    for (let row = 1; seatNumber <= bus.totalSeats; row++) {
      for (let column = 1; column <= 4 && seatNumber <= bus.totalSeats; column++) {
        const number = String(seatNumber++).padStart(2, '0');
        seats.push({
          seatNumber: number,
          status: 'Available',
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

  toggleSeat(seatNumber: string, passengerCount: number): void {
    if (!this.availableSeatNumbers().includes(seatNumber)) return;
    if (this.selectedSeatNumbers().includes(seatNumber)) {
      this.selectedSeatNumbers.update((items) => items.filter((item) => item !== seatNumber));
      return;
    }
    if (this.selectedSeatNumbers().length < passengerCount) {
      this.selectedSeatNumbers.update((items) => [...items, seatNumber]);
    }
  }

  isSelectionValid(bus: Bus, passengerCount: number): boolean {
    const selected = this.selectedSeatNumbers();
    return bus.status === 'Active'
      && selected.length > 0
      && selected.length === passengerCount
      && new Set(selected).size === selected.length
      && selected.every((seat) => this.availableSeatNumbers().includes(seat));
  }
}
