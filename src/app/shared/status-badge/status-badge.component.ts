import { Component, Input } from '@angular/core';
@Component({
  selector: 'app-status-badge',
  template: `<span class="status-badge" [class]="'status-badge ' + status.toLowerCase()">{{ status }}</span>`,
  styleUrl: './status-badge.component.scss',
})
export class StatusBadgeComponent {
  @Input({ required: true }) status!: string;
}
