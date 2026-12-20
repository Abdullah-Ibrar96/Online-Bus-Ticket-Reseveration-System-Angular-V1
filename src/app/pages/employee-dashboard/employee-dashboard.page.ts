import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DashboardDataService } from '../../services/dashboard-data.service';
import { BookingTableComponent } from '../../shared/booking-table/booking-table.component';
import { PageHeaderComponent } from '../../shared/page-header/page-header.component';
import { StatCardComponent } from '../../shared/stat-card/stat-card.component';

@Component({
  selector: 'app-employee-dashboard-page',
  imports: [RouterLink, BookingTableComponent, PageHeaderComponent, StatCardComponent],
  templateUrl: './employee-dashboard.page.html',
  styleUrl: './employee-dashboard.page.scss',
})
export class EmployeeDashboardPage {
  private readonly dashboardData = inject(DashboardDataService);
  protected readonly statistics = this.dashboardData.employeeStatistics;
  protected readonly bookings = this.dashboardData.recentBookings;
  constructor() {
    this.dashboardData.loadEmployee();
  }
  protected readonly today = new Intl.DateTimeFormat('en', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  }).format(new Date());
}
