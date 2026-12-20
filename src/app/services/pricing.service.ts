import { inject, Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../environments/environment';
import { BusType, FarePreview, Price } from '../models/module2.models';
import { ApiPrice, apiStatus, mapPrice, toPriceRequest } from './api-map';

@Injectable({ providedIn: 'root' })
export class PricingService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}/prices`;
  readonly prices = signal<Price[]>([]);

  loadAll(): Promise<void> {
    return firstValueFrom(this.http.get<ApiPrice[]>(this.baseUrl))
      .then((response) => this.prices.set(response.map(mapPrice)))
      .catch(() => this.prices.set([]));
  }

  getById(id: string): Price | undefined {
    return this.prices().find((price) => price.id === id);
  }

  create(price: Omit<Price, 'id'>): void {
    this.http.post<ApiPrice>(this.baseUrl, toPriceRequest(price)).subscribe((response) => {
      const created = mapPrice(response);
      const apply = (saved: Price) => this.prices.update((items) => [...items, saved]);
      if (price.status === 'Inactive') {
        this.http.patch<ApiPrice>(`${this.baseUrl}/${created.id}/status`, { status: 'inactive' }).subscribe((updated) => apply(mapPrice(updated)));
      } else {
        apply(created);
      }
    });
  }

  update(id: string, changes: Omit<Price, 'id'>): void {
    const current = this.getById(id);
    this.http.put<ApiPrice>(`${this.baseUrl}/${id}`, toPriceRequest(changes, current?.effectiveFrom)).subscribe(() => {
      this.http.patch<ApiPrice>(`${this.baseUrl}/${id}/status`, { status: apiStatus(changes.status) }).subscribe((updated) => {
        const price = mapPrice(updated);
        this.prices.update((items) => items.map((item) => item.id === id ? price : item));
      });
    });
  }

  delete(id: string): void {
    this.http.delete<void>(`${this.baseUrl}/${id}`).subscribe(() => {
      this.prices.update((items) => items.filter((item) => item.id !== id));
    });
  }

  findApplicablePrice(
    busType: BusType,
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
