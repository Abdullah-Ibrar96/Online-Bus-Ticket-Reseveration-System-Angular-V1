import { Injectable } from '@angular/core';
import {
  ADMIN_STATISTICS,
  BUS_AVAILABILITY,
  EMPLOYEE_STATISTICS,
  RECENT_BOOKINGS,
} from '../data/mock-dashboard-data';

@Injectable({ providedIn: 'root' })
export class DashboardDataService {
  readonly adminStatistics = ADMIN_STATISTICS;
  readonly employeeStatistics = EMPLOYEE_STATISTICS;
  readonly recentBookings = RECENT_BOOKINGS;
  readonly busAvailability = BUS_AVAILABILITY;
}
