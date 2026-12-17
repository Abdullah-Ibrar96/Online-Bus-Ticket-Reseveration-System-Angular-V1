import { Component, EventEmitter, Input, Output } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { NavigationItem, UserRole } from '../../models/app.models';
import { BrandMarkComponent } from '../brand-mark/brand-mark.component';

@Component({
  selector: 'app-portal-sidebar',
  imports: [BrandMarkComponent, RouterLink, RouterLinkActive],
  template: `
    <aside class="sidebar">
      <div class="sidebar-brand">
        <app-brand-mark />
      </div>
      <div class="section-label">WORKSPACE</div>
      <nav class="sidebar-nav" aria-label="Main navigation">
        @for (item of navigationItems; track item.route) {
          <a
            class="nav-item"
            [routerLink]="item.route"
            routerLinkActive="active"
            [routerLinkActiveOptions]="{ exact: true }"
            (click)="navigationSelected.emit()"
          >
            <i class="bi" [class]="item.icon" aria-hidden="true"></i>
            <span>{{ item.label }}</span>
            @if (item.module) {
              <small>{{ item.module }}</small>
            }
          </a>
        }
      </nav>
      <div class="sidebar-spacer"></div>
      <div class="sidebar-note">
        <i class="bi bi-shield-check" aria-hidden="true"></i>
        <span>Secure operations<br />management</span>
      </div>
      <button type="button" class="sidebar-logout" (click)="logoutRequested.emit()">
        <i class="bi bi-box-arrow-right" aria-hidden="true"></i>
        <span>Log out</span>
      </button>
      <div class="sidebar-footer">SRC Travel Agencies <span>·</span> v1.0</div>
    </aside>
  `,
  styleUrl: './portal-sidebar.component.scss',
})
export class PortalSidebarComponent {
  @Input({ required: true }) role!: UserRole;
  @Output() readonly logoutRequested = new EventEmitter<void>();
  @Output() readonly navigationSelected = new EventEmitter<void>();

  get navigationItems(): readonly NavigationItem[] {
    if (this.role === 'admin') {
      return [
        { label: 'Dashboard', route: '/admin/dashboard', icon: 'bi-grid-1x2-fill' },
        { label: 'Bus Management', route: '/admin/buses', icon: 'bi-bus-front', module: 'M2' },
        { label: 'Employee Management', route: '/admin/employees', icon: 'bi-people', module: 'M2' },
        { label: 'Price Management', route: '/admin/pricing', icon: 'bi-currency-exchange', module: 'M2' },
      ];
    }

    return [
      { label: 'Dashboard', route: '/employee/dashboard', icon: 'bi-grid-1x2-fill' },
      { label: 'Bus Enquiry', route: '/employee/enquiry', icon: 'bi-search', module: 'M3' },
      { label: 'Ticket Booking', route: '/employee/booking', icon: 'bi-ticket-perforated', module: 'M3' },
      { label: 'Ticket Cancellation', route: '/employee/cancellation', icon: 'bi-ticket', module: 'M4' },
      { label: 'Search Records', route: '/employee/search', icon: 'bi-folder2-open', module: 'M4' },
      { label: 'Change Password', route: '/employee/change-password', icon: 'bi-key', module: '—' },
    ];
  }
}
