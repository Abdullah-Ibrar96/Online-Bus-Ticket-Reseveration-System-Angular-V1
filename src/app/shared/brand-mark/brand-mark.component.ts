import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-brand-mark',
  template: `
    <span class="brand-symbol" aria-hidden="true"><i class="bi bi-bus-front-fill"></i></span>
    <span class="brand-copy">
      <strong>SRC Travel</strong>
      @if (!compact) {
        <small>AGENCIES</small>
      }
    </span>
  `,
  styleUrl: './brand-mark.component.scss',
})
export class BrandMarkComponent {
  @Input() compact = false;
}
