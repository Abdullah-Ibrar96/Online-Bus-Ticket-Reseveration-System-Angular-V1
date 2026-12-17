import { Component, EventEmitter, Input, Output, signal } from '@angular/core';
import { User } from '../../models/app.models';

@Component({
  selector: 'app-user-profile-dropdown',
  template: `
    <div class="profile-wrap">
      <button
        class="profile-trigger"
        type="button"
        [attr.aria-expanded]="isOpen()"
        aria-haspopup="menu"
        aria-label="Open profile menu"
        (click)="isOpen.update((open) => !open)"
      >
        <span class="avatar">{{ initials }}</span>
        <span class="profile-copy d-none d-sm-grid">
          <strong>{{ user.displayName }}</strong>
          <small>{{ user.title }}</small>
        </span>
        <i class="bi bi-chevron-down profile-chevron" aria-hidden="true"></i>
      </button>
      @if (isOpen()) {
        <div class="profile-menu" role="menu">
          <div class="menu-user">
            <strong>{{ user.displayName }}</strong>
            <span>{{ user.title }}</span>
          </div>
          <button type="button" role="menuitem" class="logout-option" (click)="requestLogout()">
            <i class="bi bi-box-arrow-right" aria-hidden="true"></i>
            Sign out
          </button>
        </div>
      }
    </div>
  `,
  styleUrl: './user-profile-dropdown.component.scss',
})
export class UserProfileDropdownComponent {
  @Input({ required: true }) user!: User;
  @Output() readonly logout = new EventEmitter<void>();
  protected readonly isOpen = signal(false);

  get initials(): string {
    return this.user.displayName
      .split(' ')
      .map((part) => part.charAt(0))
      .slice(0, 2)
      .join('')
      .toUpperCase();
  }

  protected requestLogout(): void {
    this.isOpen.set(false);
    this.logout.emit();
  }
}
