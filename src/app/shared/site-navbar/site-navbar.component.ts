import { Component, inject, signal } from '@angular/core';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { filter } from 'rxjs';

@Component({
  selector: 'app-site-navbar',
  imports: [RouterLink],
  templateUrl: './site-navbar.component.html',
  styleUrl: './site-navbar.component.scss',
})
export class SiteNavbarComponent {
  private readonly router = inject(Router);
  readonly visible = signal(this.isPublicRoute(this.router.url));

  constructor() {
    this.router.events
      .pipe(filter((event): event is NavigationEnd => event instanceof NavigationEnd))
      .subscribe(event => this.visible.set(this.isPublicRoute(event.urlAfterRedirects)));
  }

  private isPublicRoute(url: string): boolean {
    return !url.startsWith('/admin') && !url.startsWith('/employee');
  }
}
