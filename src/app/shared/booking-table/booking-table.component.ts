import { Component, Input } from '@angular/core';
import { BookingSummary } from '../../models/app.models';
import { StatusBadgeComponent } from '../status-badge/status-badge.component';

@Component({
  selector: 'app-booking-table',
  imports: [StatusBadgeComponent],
  template: `
    <div class="table-responsive">
      <table class="table booking-table align-middle mb-0">
        <thead>
          <tr>
            <th scope="col">Booking ID</th>
            <th scope="col">Passenger</th>
            <th scope="col">Route</th>
            <th scope="col">Departure</th>
            <th scope="col">Seats</th>
            <th scope="col">Amount</th>
            <th scope="col">Status</th>
          </tr>
        </thead>
        <tbody>
          @for (booking of bookings; track booking.id) {
            <tr>
              <td class="booking-id">{{ booking.id }}</td>
              <td class="passenger-name">{{ booking.passenger }}</td>
              <td>{{ booking.route }}</td>
              <td>{{ booking.departure }}</td>
              <td>{{ booking.seats }}</td>
              <td class="amount">{{ booking.amount }}</td>
              <td><app-status-badge [status]="booking.status" /></td>
            </tr>
          } @empty {
            <tr>
              <td class="empty-state" colspan="7">No bookings to display.</td>
            </tr>
          }
        </tbody>
      </table>
    </div>
  `,
  styleUrl: './booking-table.component.scss',
})
export class BookingTableComponent {
  @Input({ required: true }) bookings: readonly BookingSummary[] = [];
}
