import { Injectable, signal } from '@angular/core';
import { MOCK_PRICES } from '../data/mock-module2-data';
import { FarePreview, Price } from '../models/module2.models';

@Injectable({ providedIn: 'root' })
export class PricingService {
  readonly prices = signal<Price[]>(MOCK_PRICES.map((price) => structuredClone(price)));

  getById(id: number): Price | undefined {
    return this.prices().find((price) => price.id === id);
  }

  create(price: Omit<Price, 'id'>): Price {
    const created = { ...price, id: Math.max(0, ...this.prices().map((item) => item.id)) + 1 };
    this.prices.update((items) => [...items, created]);
    return created;
  }

  update(id: number, changes: Omit<Price, 'id'>): void {
    this.prices.update((items) => items.map((item) => item.id === id ? { ...changes, id } : item));
  }

  delete(id: number): void {
    this.prices.update((items) => items.filter((item) => item.id !== id));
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
