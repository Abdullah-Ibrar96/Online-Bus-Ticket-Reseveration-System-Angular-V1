import { inject, Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { Bus } from '../models/module2.models';

@Injectable({ providedIn: 'root' })
export class BusService {
  private readonly http = inject(HttpClient);
  readonly buses = signal<Bus[]>([]);

  loadAll(): void {
    this.http.get<Bus[] | { items: Bus[] }>(`${environment.apiBaseUrl}/buses`).subscribe((response) => {
      this.buses.set(Array.isArray(response) ? response : response.items ?? []);
    });
  }

  getById(id: number): Bus | undefined {
    return this.buses().find((bus) => bus.id === id);
  }

  loadById(id: number): void {
    this.http.get<Bus>(`${environment.apiBaseUrl}/buses/${id}`).subscribe((bus) => {
      this.buses.update((items) => {
        const exists = items.some((item) => item.id === bus.id);
        return exists ? items.map((item) => item.id === bus.id ? bus : item) : [...items, bus];
      });
    });
  }

  create(bus: Omit<Bus, 'id'>): Bus | undefined {
    let created: Bus | undefined;
    this.http.post<Bus>(`${environment.apiBaseUrl}/buses`, bus).subscribe((response) => {
      created = response;
      this.buses.update((items) => [...items, response]);
    });
    return created;
  }

  update(id: number, changes: Omit<Bus, 'id'>): void {
    this.http.put<Bus>(`${environment.apiBaseUrl}/buses/${id}`, changes).subscribe((bus) => {
      this.buses.update((items) => items.map((item) => item.id === id ? bus : item));
    });
  }

  delete(id: number): void {
    this.http.delete<void>(`${environment.apiBaseUrl}/buses/${id}`).subscribe(() => {
      this.buses.update((items) => items.filter((item) => item.id !== id));
    });
  }
}
