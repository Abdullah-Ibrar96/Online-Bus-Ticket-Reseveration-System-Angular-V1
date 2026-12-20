import { inject, Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { forkJoin } from 'rxjs';
import { environment } from '../../environments/environment';
import { BookingSummary, BusAvailability, DashboardStatistics } from '../models/app.models';
import { bookingStatus, clock } from './api-map';

interface ApiDashboard {
  totalBuses?: number;
  activeBuses?: number;
  totalEmployees?: number;
  activeEmployees?: number;
  totalBookings?: number;
  todaysBookings?: number;
  cancelledTickets?: number;
  availableSeats?: number;
  recentBookings?: Array<{
    id: string;
    passenger: string;
    route: string;
    departure: string;
    bus: string;
    seats: number;
    amount: number;
    status: string;
  }>;
}

interface ApiAvailability {
  busNumber: string;
  route: { startingLocation: string; destinationLocation: string };
  departureTime: string;
  totalSeats: number;
  bookedSeats: number;
}

@Injectable({ providedIn: 'root' })
export class DashboardDataService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}/dashboard`;

  readonly adminStatistics = signal<DashboardStatistics[]>([]);
  readonly employeeStatistics = signal<DashboardStatistics[]>([]);
  readonly recentBookings = signal<BookingSummary[]>([]);
  readonly busAvailability = signal<BusAvailability[]>([]);

  loadAdmin(): void {
    forkJoin({
      dashboard: this.http.get<ApiDashboard>(`${this.baseUrl}/admin`),
      availability: this.http.get<ApiAvailability[]>(`${this.baseUrl}/bus-availability`),
    }).subscribe({
      next: ({ dashboard, availability }) => {
        this.adminStatistics.set([
          this.stat('Buses', dashboard.totalBuses ?? 0, `${dashboard.activeBuses ?? 0} active`, 'bi-bus-front', 'navy'),
          this.stat('Employees', dashboard.totalEmployees ?? 0, `${dashboard.activeEmployees ?? 0} active`, 'bi-people', 'teal'),
          this.stat('Bookings', dashboard.totalBookings ?? 0, `${dashboard.todaysBookings ?? 0} today`, 'bi-ticket-perforated', 'blue'),
          this.stat('Cancellations', dashboard.cancelledTickets ?? 0, 'All time', 'bi-x-circle', 'amber'),
        ]);
        this.recentBookings.set(this.mapBookings(dashboard.recentBookings ?? []));
        this.busAvailability.set(this.mapAvailability(availability));
      },
      error: () => {
        this.adminStatistics.set([]);
        this.recentBookings.set([]);
        this.busAvailability.set([]);
      },
    });
  }

  loadEmployee(): void {
    this.http.get<ApiDashboard>(`${this.baseUrl}/employee`).subscribe({
      next: (dashboard) => {
        this.employeeStatistics.set([
          this.stat('My bookings', dashboard.totalBookings ?? 0, `${dashboard.todaysBookings ?? 0} today`, 'bi-ticket-perforated', 'navy'),
          this.stat('Active buses', dashboard.activeBuses ?? 0, `${dashboard.availableSeats ?? 0} seats open`, 'bi-bus-front', 'teal'),
        ]);
        this.recentBookings.set(this.mapBookings(dashboard.recentBookings ?? []));
      },
      error: () => {
        this.employeeStatistics.set([]);
        this.recentBookings.set([]);
      },
    });
  }

  private mapBookings(bookings: NonNullable<ApiDashboard['recentBookings']>): BookingSummary[] {
    return bookings.map((booking) => ({
      id: booking.id,
      passenger: booking.passenger,
      route: booking.route,
      departure: booking.departure,
      bus: booking.bus,
      seats: booking.seats,
      amount: Number(booking.amount).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
      status: bookingStatus(booking.status),
    }));
  }

  private mapAvailability(items: ApiAvailability[]): BusAvailability[] {
    return items.map((item) => ({
      bus: item.busNumber,
      route: `${item.route.startingLocation} → ${item.route.destinationLocation}`,
      departure: clock(String(item.departureTime)),
      totalSeats: item.totalSeats,
      bookedSeats: item.bookedSeats,
      status: 'On time',
    }));
  }

  private stat(
    label: string,
    value: number,
    detail: string,
    icon: string,
    tone: DashboardStatistics['tone'],
  ): DashboardStatistics {
    return { label, value: String(value), detail, icon, tone };
  }
}
