import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DashboardDataService } from '../../services/dashboard-data.service';
import { BookingTableComponent } from '../../shared/booking-table/booking-table.component';
import { PageHeaderComponent } from '../../shared/page-header/page-header.component';
import { StatCardComponent } from '../../shared/stat-card/stat-card.component';

@Component({
  selector: 'app-admin-dashboard-page',
  imports: [RouterLink, BookingTableComponent, PageHeaderComponent, StatCardComponent],
  templateUrl: './admin-dashboard.page.html',
  styleUrl: './admin-dashboard.page.scss',
})
export class AdminDashboardPage {
  private readonly dashboardData = inject(DashboardDataService);
  protected readonly statistics = this.dashboardData.adminStatistics;
  protected readonly bookings = this.dashboardData.recentBookings;
  protected readonly buses = this.dashboardData.busAvailability;
  constructor() {
    this.dashboardData.loadAdmin();
  }
  protected readonly today = new Intl.DateTimeFormat('en', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  }).format(new Date());
}
