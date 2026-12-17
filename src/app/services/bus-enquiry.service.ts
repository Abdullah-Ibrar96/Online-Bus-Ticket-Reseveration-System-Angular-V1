import { Injectable, inject } from '@angular/core';
import { Bus } from '../models/module2.models';
import { BusSearchResult, EnquiryRequest } from '../models/module3.models';
import { BusService } from './bus.service';
import { PricingService } from './pricing.service';
import { SeatSelectionService } from './seat-selection.service';

@Injectable({ providedIn: 'root' })
export class BusEnquiryService {
  private readonly buses = inject(BusService);
  private readonly pricing = inject(PricingService);
  private readonly seats = inject(SeatSelectionService);

  search(request: EnquiryRequest): BusSearchResult[] {
    const start = request.startingLocation.trim().toLowerCase();
    const destination = request.destinationLocation.trim().toLowerCase();

    return this.buses.buses()
      .filter((bus) => this.routeSupportsJourney(bus, start, destination))
      .map((bus) => {
        const distance = this.calculateJourneyDistance(bus, request.startingLocation, request.destinationLocation);
        const price = this.pricing.findApplicablePrice(
          bus.busType,
          request.startingLocation,
          request.destinationLocation,
        );
        return {
          bus,
          journeyDistance: distance,
          baseFare: price?.baseFare ?? null,
          availableSeats: this.seats.availableSeatCount(bus),
          arrivalTime: bus.arrivalTime,
        };
      })
      .filter((result) =>
        (!request.departureTime ||
          result.bus.departureTime >= request.departureTime),
      );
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
