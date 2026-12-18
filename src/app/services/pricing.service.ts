import { inject, Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { FarePreview, Price } from '../models/module2.models';

@Injectable({ providedIn: 'root' })
export class PricingService {
  private readonly http = inject(HttpClient);
  readonly prices = signal<Price[]>([]);

  loadAll(): void {
    this.http.get<Price[] | { items: Price[] }>(`${environment.apiBaseUrl}/prices`).subscribe((response) => {
      this.prices.set(Array.isArray(response) ? response : response.items ?? []);
    });
  }

  getById(id: number): Price | undefined {
    return this.prices().find((price) => price.id === id);
  }

  create(price: Omit<Price, 'id'>): void {
    this.http.post<Price>(`${environment.apiBaseUrl}/prices`, price).subscribe((created) => {
      this.prices.update((items) => [...items, created]);
    });
  }

  update(id: number, changes: Omit<Price, 'id'>): void {
    this.http.put<Price>(`${environment.apiBaseUrl}/prices/${id}`, changes).subscribe((updated) => {
      this.prices.update((items) => items.map((item) => item.id === id ? updated : item));
    });
  }

  delete(id: number): void {
    this.http.delete<void>(`${environment.apiBaseUrl}/prices/${id}`).subscribe(() => {
      this.prices.update((items) => items.filter((item) => item.id !== id));
    });
  }

  findApplicablePrice(
    busType: import('../models/module2.models').BusType,
    startingLocation: string,
    destinationLocation: string,
  ): Price | undefined {
    const start = startingLocation.trim().toLowerCase();
    const destination = destinationLocation.trim().toLowerCase();
    return this.prices().find((price) =>
      price.status === 'Active' &&
      price.busType === busType &&
      price.startingLocation.trim().toLowerCase() === start &&
      price.destinationLocation.trim().toLowerCase() === destination,
    );
  }

  calculateFare(baseFare: number, taxPercentage: number, additionalCharges: number, age: number): FarePreview {
    let discountPercentage = 0;
    let ageCategory = 'Above 12 to 50 years';
    if (age <= 5) {
      discountPercentage = 100;
      ageCategory = 'Up to 5 years';
    } else if (age <= 12) {
      discountPercentage = 50;
      ageCategory = 'Above 5 to 12 years';
    } else if (age > 50) {
      discountPercentage = 30;
      ageCategory = 'Above 50 years';
    }
    const baseAfterDiscount = baseFare - (baseFare * discountPercentage / 100);
    const taxableAmount = baseAfterDiscount + additionalCharges;
    const taxAmount = taxableAmount * taxPercentage / 100;
    return {
      baseFare,
      ageCategory,
      discountPercentage,
      discountAmount: baseFare - baseAfterDiscount,
      taxAmount,
      finalFare: taxableAmount + taxAmount,
    };
  }
}
