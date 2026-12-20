import { inject, Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../environments/environment';
import { Bus } from '../models/module2.models';
import { ApiBus, apiStatus, mapBus, toBusRequest } from './api-map';

@Injectable({ providedIn: 'root' })
export class BusService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}/buses`;
  readonly buses = signal<Bus[]>([]);

  loadAll(): Promise<void> {
    return firstValueFrom(this.http.get<ApiBus[]>(this.baseUrl))
      .then((response) => this.buses.set(response.map(mapBus)))
      .catch(() => this.buses.set([]));
  }

  getById(id: string): Bus | undefined {
    return this.buses().find((bus) => bus.id === id);
  }

  upsert(bus: Bus): void {
    this.buses.update((items) => {
      const exists = items.some((item) => item.id === bus.id);
      return exists ? items.map((item) => item.id === bus.id ? { ...item, ...bus, intermediateStops: bus.intermediateStops.length ? bus.intermediateStops : item.intermediateStops } : item) : [...items, bus];
    });
  }

  async fetchById(id: string): Promise<Bus | null> {
    try {
      const bus = mapBus(await firstValueFrom(this.http.get<ApiBus>(`${this.baseUrl}/${id}`)));
      this.upsert(bus);
      return bus;
    } catch {
      return null;
    }
  }

  loadById(id: string): void {
    void this.fetchById(id);
  }

  create(bus: Omit<Bus, 'id'>): void {
    this.http.post<ApiBus>(this.baseUrl, toBusRequest(bus)).subscribe((response) => {
      const created = mapBus(response);
      const apply = (saved: Bus) => this.buses.update((items) => [...items, saved]);
      if (bus.status === 'Inactive') {
        this.http.patch<ApiBus>(`${this.baseUrl}/${created.id}/status`, { status: 'inactive' }).subscribe((updated) => apply(mapBus(updated)));
      } else {
        apply(created);
      }
    });
  }

  update(id: string, changes: Omit<Bus, 'id'>): void {
    this.http.put<ApiBus>(`${this.baseUrl}/${id}`, toBusRequest(changes)).subscribe(() => {
      this.http.patch<ApiBus>(`${this.baseUrl}/${id}/status`, { status: apiStatus(changes.status) }).subscribe((updated) => {
        const bus = mapBus(updated);
        this.buses.update((items) => items.map((item) => item.id === id ? bus : item));
      });
    });
  }

  delete(id: string): void {
    this.http.delete<void>(`${this.baseUrl}/${id}`).subscribe(() => {
      this.buses.update((items) => items.filter((item) => item.id !== id));
    });
  }
}
