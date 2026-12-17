import { Component, EventEmitter, Input, Output } from '@angular/core';
import { User } from '../../models/app.models';
import { BrandMarkComponent } from '../brand-mark/brand-mark.component';
import { UserProfileDropdownComponent } from '../user-profile-dropdown/user-profile-dropdown.component';

@Component({
  selector: 'app-portal-navbar',
  imports: [BrandMarkComponent, UserProfileDropdownComponent],
  template: `
    <header class="topbar">
      <div class="topbar-left">
        <button
          type="button"
          class="mobile-menu-button"
          aria-label="Toggle navigation menu"
          [attr.aria-expanded]="sidebarOpen"
          (click)="menuToggle.emit()"
        >
          <i class="bi bi-list" aria-hidden="true"></i>
        </button>
        <app-brand-mark [compact]="true" />
      </div>
      <div class="topbar-right">
        <span class="environment-label d-none d-md-inline-flex">
          <span class="environment-dot"></span>
          Operations portal
        </span>
        <app-user-profile-dropdown [user]="user" (logout)="logout.emit()" />
      </div>
    </header>
  `,
  styleUrl: './portal-navbar.component.scss',
})
export class PortalNavbarComponent {
  @Input({ required: true }) user!: User;
  @Input() sidebarOpen = false;
  @Output() readonly menuToggle = new EventEmitter<void>();
  @Output() readonly logout = new EventEmitter<void>();
}
