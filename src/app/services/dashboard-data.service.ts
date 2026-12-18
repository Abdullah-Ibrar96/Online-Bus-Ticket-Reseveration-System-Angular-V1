import { inject, Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { BookingSummary, BusAvailability, DashboardStatistics } from '../models/app.models';

@Injectable({ providedIn: 'root' })
export class DashboardDataService {
  private readonly http = inject(HttpClient);

  readonly adminStatistics = signal<DashboardStatistics[]>([]);
  readonly employeeStatistics = signal<DashboardStatistics[]>([]);
  readonly recentBookings = signal<BookingSummary[]>([]);
  readonly busAvailability = signal<BusAvailability[]>([]);

  loadAdmin(): void {
    this.http.get<{
      statistics: DashboardStatistics[];
      recentBookings: BookingSummary[];
      busAvailability: BusAvailability[];
    }>(`${environment.apiBaseUrl}/dashboard/admin`).subscribe((response) => {
      this.adminStatistics.set(response.statistics ?? []);
      this.recentBookings.set(response.recentBookings ?? []);
      this.busAvailability.set(response.busAvailability ?? []);
    });
  }

  loadEmployee(): void {
    this.http.get<{
      statistics: DashboardStatistics[];
      recentBookings: BookingSummary[];
      busAvailability: BusAvailability[];
    }>(`${environment.apiBaseUrl}/dashboard/employee`).subscribe((response) => {
      this.employeeStatistics.set(response.statistics ?? []);
      this.recentBookings.set(response.recentBookings ?? []);
      this.busAvailability.set(response.busAvailability ?? []);
    });
  }
}
