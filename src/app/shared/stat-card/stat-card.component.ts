import { Component, Input } from '@angular/core';
import { DashboardStatistics } from '../../models/app.models';

@Component({
  selector: 'app-stat-card',
  template: `
    <article class="stat-card card h-100">
      <div class="stat-top">
        <span>{{ stat.label }}</span>
        <span class="stat-icon" [class]="'stat-icon tone-' + stat.tone" aria-hidden="true">
          <i class="bi" [class]="stat.icon"></i>
        </span>
      </div>
      <div class="stat-value">{{ stat.value }}</div>
      <div class="stat-detail">{{ stat.detail }}</div>
    </article>
  `,
  styleUrl: './stat-card.component.scss',
})
export class StatCardComponent {
  @Input({ required: true }) stat!: DashboardStatistics;
}
