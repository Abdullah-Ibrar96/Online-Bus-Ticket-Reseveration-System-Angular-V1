import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { SiteFooterComponent } from './shared/site-footer/site-footer.component';
import { SiteNavbarComponent } from './shared/site-navbar/site-navbar.component';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, SiteNavbarComponent, SiteFooterComponent],
  template: `
    <app-site-navbar />
    <router-outlet />
    <app-site-footer />
  `,
})
export class App {}
