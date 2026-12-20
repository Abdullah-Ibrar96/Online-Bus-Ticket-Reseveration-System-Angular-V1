import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../environments/environment';
import { Bus } from '../models/module2.models';
import { BusSearchResult, EnquiryRequest } from '../models/module3.models';
import { ApiEnquiryResult, mapEnquiry } from './api-map';
import { BusService } from './bus.service';

@Injectable({ providedIn: 'root' })
export class BusEnquiryService {
  private readonly buses = inject(BusService);
  private readonly http = inject(HttpClient);

  async search(request: EnquiryRequest): Promise<BusSearchResult[]> {
    try {
      const response = await firstValueFrom(this.http.post<ApiEnquiryResult[]>(
        `${environment.apiBaseUrl}/enquiries/search`,
        {
          startingLocation: request.startingLocation,
          destinationLocation: request.destinationLocation,
          travelDate: request.travelDate,
          ...(request.departureTime
            ? { departureTime: request.departureTime.length === 5 ? `${request.departureTime}:00` : request.departureTime }
            : {}),
        },
      ));
      return response.map((item) => {
        const result = mapEnquiry(item);
        this.buses.upsert(result.bus);
        return result;
      });
    } catch {
      return [];
    }
  }

  routeSupportsJourney(bus: Bus, start: string, destination: string): boolean {
    if (!start && !destination) return true;
    const route = [bus.startingLocation, ...bus.intermediateStops.map((stop) => stop.stopName), bus.destinationLocation];
    const normalized = route.map((location) => location.toLowerCase());
    if (start && destination) {
      const startIndex = normalized.indexOf(start);
      const destinationIndex = normalized.indexOf(destination);
      return startIndex >= 0 && destinationIndex > startIndex;
    }
    return !start
      ? normalized.includes(destination)
      : normalized.includes(start);
  }

  calculateJourneyDistance(bus: Bus, startName: string, destinationName: string): number {
    const route = [
      { name: bus.startingLocation, distance: 0 },
      ...bus.intermediateStops.map((stop) => ({ name: stop.stopName, distance: stop.distanceFromStart ?? 0 })),
      { name: bus.destinationLocation, distance: bus.distance },
    ];
    const start = route.find((stop) => stop.name.toLowerCase() === startName.trim().toLowerCase());
    const destinationStop = route.find((stop) => stop.name.toLowerCase() === destinationName.trim().toLowerCase());
    if (!start || !destinationStop) return 0;
    return Math.max(0, destinationStop.distance - start.distance);
  }
}
