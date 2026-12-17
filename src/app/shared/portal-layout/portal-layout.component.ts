import { Component, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterOutlet } from '@angular/router';
import { UserRole } from '../../models/app.models';
import { AuthService } from '../../services/auth.service';
import { PortalNavbarComponent } from '../portal-navbar/portal-navbar.component';
import { PortalSidebarComponent } from '../portal-sidebar/portal-sidebar.component';

@Component({
  selector: 'app-portal-layout',
  imports: [RouterOutlet, PortalNavbarComponent, PortalSidebarComponent],
  template: `
    <div class="portal-shell" [class.sidebar-open]="sidebarOpen()">
      @if (sidebarOpen()) {
        <button class="sidebar-backdrop" type="button" aria-label="Close navigation" (click)="closeSidebar()"></button>
      }
      <app-portal-sidebar
        class="portal-sidebar"
        [role]="role"
        (logoutRequested)="logout()"
        (navigationSelected)="closeSidebar()"
      />
      <div class="portal-main">
        @if (user(); as currentUser) {
          <app-portal-navbar
            [user]="currentUser"
            [sidebarOpen]="sidebarOpen()"
            (menuToggle)="toggleSidebar()"
            (logout)="logout()"
          />
        }
        <main class="portal-content">
          <router-outlet />
        </main>
      </div>
    </div>
  `,
  styleUrl: './portal-layout.component.scss',
})
export class PortalLayout {
  readonly role: UserRole;
  readonly user: AuthService['currentUser'];
  protected readonly sidebarOpen = signal(false);

  constructor(
    route: ActivatedRoute,
    private readonly auth: AuthService,
    private readonly router: Router,
  ) {
    this.role = route.snapshot.data['role'] as UserRole;
    this.user = auth.currentUser;
  }

  protected toggleSidebar(): void {
    this.sidebarOpen.update((open) => !open);
  }

  protected closeSidebar(): void {
    this.sidebarOpen.set(false);
  }

  protected logout(): void {
    this.auth.logout();
    void this.router.navigateByUrl('/login');
  }
}
