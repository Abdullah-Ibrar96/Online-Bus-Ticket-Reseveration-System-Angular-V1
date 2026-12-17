import { Injectable, signal } from '@angular/core';
import { MOCK_BUSES } from '../data/mock-module2-data';
import { Bus } from '../models/module2.models';

@Injectable({ providedIn: 'root' })
export class BusService {
  readonly buses = signal<Bus[]>(MOCK_BUSES.map((bus) => structuredClone(bus)));

  getById(id: number): Bus | undefined {
    return this.buses().find((bus) => bus.id === id);
  }

  create(bus: Omit<Bus, 'id'>): Bus {
    const created = { ...bus, id: Math.max(0, ...this.buses().map((item) => item.id)) + 1 };
    this.buses.update((items) => [...items, created]);
    return created;
  }

  update(id: number, changes: Omit<Bus, 'id'>): void {
    this.buses.update((items) => items.map((item) => item.id === id ? { ...changes, id } : item));
  }

  delete(id: number): void {
    this.buses.update((items) => items.filter((item) => item.id !== id));
  }
}
