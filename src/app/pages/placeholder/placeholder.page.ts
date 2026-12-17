import { Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { PageHeaderComponent } from '../../shared/page-header/page-header.component';

@Component({
  selector: 'app-placeholder-page',
  imports: [PageHeaderComponent, RouterLink],
  template: `
    <app-page-header [title]="title" [subtitle]="subtitle" />
    <section class="placeholder-card">
      <span class="placeholder-icon"><i class="bi bi-cone-striped" aria-hidden="true"></i></span>
      <span class="module-label">{{ module }} PLACEHOLDER</span>
      <h2>{{ title }} is coming in a future module</h2>
      <p>This navigation item is included for orientation only. No management or transaction actions are available in Module 1.</p>
      <a class="btn back-button" [routerLink]="dashboardRoute">
        <i class="bi bi-arrow-left" aria-hidden="true"></i> Back to dashboard
      </a>
    </section>
  `,
  styles: `
    .placeholder-card {
      display: grid;
      justify-items: center;
      max-width: 38rem;
      margin: 2rem auto;
      padding: 3.5rem 2rem;
      border: 1px solid #e8edf2;
      border-radius: 1rem;
      background: #fff;
      text-align: center;
    }

    .placeholder-icon {
      display: grid;
      width: 3.25rem;
      height: 3.25rem;
      place-items: center;
      border-radius: 1rem;
      background: #eaf5f3;
      color: #25827b;
      font-size: 1.35rem;
    }

    .module-label {
      margin-top: 1.3rem;
      color: #21827c;
      font-size: 0.62rem;
      font-weight: 800;
      letter-spacing: 0.15em;
    }

    h2 {
      margin: 0.65rem 0 0;
      color: #263a57;
      font-size: 1.2rem;
      font-weight: 700;
    }

    p {
      max-width: 28rem;
      margin: 0.7rem 0 1.3rem;
      color: #8290a1;
      font-size: 0.82rem;
      line-height: 1.65;
    }

    .back-button {
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      border: 1px solid #dfe7ea;
      color: #3d5974;
      font-size: 0.78rem;
    }

    .back-button:hover,
    .back-button:focus-visible {
      border-color: #8cc3bd;
      background: #f4faf9;
      color: #147c78;
    }
  `,
})
export class PlaceholderPage {
  private readonly route = inject(ActivatedRoute);
  protected readonly title = this.route.snapshot.data['title'] as string;
  protected readonly module = this.route.snapshot.data['module'] as string;
  protected readonly subtitle = `${this.module} navigation placeholder`;
  protected readonly dashboardRoute = this.route.parent?.snapshot.data['role'] === 'admin'
    ? '/admin/dashboard'
    : '/employee/dashboard';
}
