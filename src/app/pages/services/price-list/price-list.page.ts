import { CommonModule } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Price } from '../../../models/module2.models';
import { PricingService } from '../../../services/pricing.service';

@Component({
  selector: 'app-price-list-page',
  imports: [CommonModule, RouterLink],
  templateUrl: './price-list.page.html',
  styleUrl: './price-list.page.scss',
})
export class PriceListPage {
  private readonly pricing = inject(PricingService);

  readonly loading = signal(true);
  readonly search = signal('');
  readonly busType = signal('');

  readonly rows = computed(() => {
    const term = this.search().trim().toLowerCase();
    const selectedType = this.busType();
    return this.pricing.prices().filter((price: Price) =>
      price.status === 'Active' &&
      (!selectedType || price.busType === selectedType) &&
      (!term || `${price.startingLocation} ${price.destinationLocation} ${price.busType}`.toLowerCase().includes(term)),
    );
  });

  readonly busTypes = computed(() =>
    [...new Set(this.pricing.prices()
      .filter((price: Price) => price.status === 'Active')
      .map((price: Price) => price.busType))]
      .sort(),
  );

  constructor() {
    void this.pricing.loadAll().finally(() => this.loading.set(false));
  }

  childFare(price: Price): number {
    return price.baseFare * 0.5;
  }

  seniorFare(price: Price): number {
    return price.baseFare * 0.7;
  }
}
