import { Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormArray, FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Bus } from '../../../models/module2.models';
import { BookingPassenger, FareBreakdown, JourneyDetails, Seat } from '../../../models/module3.models';
import { AuthService } from '../../../services/auth.service';
import { BookingService } from '../../../services/booking.service';
import { BusEnquiryService } from '../../../services/bus-enquiry.service';
import { BusService } from '../../../services/bus.service';
import { PricingService } from '../../../services/pricing.service';
import { SeatSelectionService } from '../../../services/seat-selection.service';
import { PageHeaderComponent } from '../../../shared/page-header/page-header.component';

@Component({
  selector: 'app-ticket-booking-page',
  imports: [CommonModule, ReactiveFormsModule, RouterLink, PageHeaderComponent],
  templateUrl: './ticket-booking.page.html',
  styleUrl: './ticket-booking.page.scss',
})
export class TicketBookingPage {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly fb = inject(FormBuilder);
  private readonly busService = inject(BusService);
  private readonly enquiry = inject(BusEnquiryService);
  private readonly seats = inject(SeatSelectionService);
  private readonly pricing = inject(PricingService);
  private readonly bookings = inject(BookingService);
  private readonly auth = inject(AuthService);

  readonly step = signal<'seats' | 'passengers' | 'review'>('seats');
  readonly passengerCount = signal(1);
  readonly selectedSeats = this.seats.selectedSeatNumbers;
  readonly fareBreakdown = signal<FareBreakdown | null>(null);
  readonly bus = signal<Bus | undefined>(undefined);
  readonly start: string;
  readonly destination: string;
  readonly date: string;
  journeyDistance = 0;
  readonly layout = signal<Seat[]>([]);
  readonly layoutLoading = signal(false);
  readonly layoutError = signal('');
  availableSeats = 0;

  readonly passengerForm = this.fb.nonNullable.group({
    passengers: this.fb.array([]),
  });

  readonly journey = computed<JourneyDetails | null>(() => {
    const bus = this.bus();
    if (!bus) return null;
    return {
      busId: bus.id,
      busNumber: bus.busNumber,
      busType: bus.busType,
      startingLocation: this.start,
      destinationLocation: this.destination,
      travelDate: this.date,
      departureTime: bus.departureTime,
      arrivalTime: bus.arrivalTime,
      journeyDistance: this.journeyDistance,
    };
  });

  constructor() {
    const busId = this.route.snapshot.queryParamMap.get('busId') ?? '';
    const scheduleId = this.route.snapshot.queryParamMap.get('scheduleId');
    if (scheduleId) this.seats.scheduleId.set(scheduleId);
    const cached = this.busService.getById(busId);
    this.start = this.route.snapshot.queryParamMap.get('start') ?? cached?.startingLocation ?? '';
    this.destination = this.route.snapshot.queryParamMap.get('destination') ?? cached?.destinationLocation ?? '';
    this.date = this.route.snapshot.queryParamMap.get('date') ?? new Date().toISOString().slice(0, 10);
    this.useBus(cached);
    void this.pricing.loadAll();
    this.seats.setSelectedSeats([]);
    this.setPassengerCount(Number(this.route.snapshot.queryParamMap.get('passengers')) || 1);
    if (!cached && busId) {
      void this.busService.fetchById(busId).then((bus) => {
        if (bus) this.useBus(bus);
      });
    }
  }

  private useBus(bus: Bus | undefined): void {
    this.bus.set(bus);
    this.journeyDistance = bus ? this.enquiry.calculateJourneyDistance(bus, this.start, this.destination) : 0;
    this.availableSeats = 0;
    if (bus) void this.refreshLayout();
  }

  get passengers(): FormArray {
    return this.passengerForm.controls.passengers;
  }

  setPassengerCount(count: number): void {
    const requestedCount = Number.isFinite(count) ? Math.floor(count) : 1;
    const safeCount = Math.max(
      1,
      Math.min(requestedCount, this.availableSeats > 0 ? this.availableSeats : requestedCount),
    );
    this.passengerCount.set(safeCount);
    if (this.selectedSeats().length > safeCount) {
      this.seats.setSelectedSeats(this.selectedSeats().slice(0, safeCount));
    }
    this.syncSeatStatuses();
    this.syncPassengerControls();
  }

  private syncPassengerControls(): void {
    while (this.passengers.length > this.passengerCount()) this.passengers.removeAt(this.passengers.length - 1);
    while (this.passengers.length < this.passengerCount()) {
      const index = this.passengers.length;
      const control = this.fb.nonNullable.group({
        name: ['', Validators.required],
        age: [null as number | null, [Validators.required, Validators.min(1), Validators.max(120)]],
        seatNumber: [this.selectedSeats()[index] ?? '', Validators.required],
        contactNumber: ['', index === 0 ? [Validators.required, Validators.pattern(/^[0-9+\s-]{7,15}$/)] : []],
        email: ['', Validators.email],
      });
      control.valueChanges.subscribe(() => this.updateFareBreakdown());
      this.passengers.push(control);
    }
    this.syncPassengerSeatNumbers();
  }

  toggleSeat(seatNumber: string): void {
    const bus = this.bus();
    if (!bus) return;
    this.seats.toggleSeat(seatNumber, this.passengerCount());
    this.syncSeatStatuses();
    this.syncPassengerSeatNumbers();
  }

  private syncPassengerSeatNumbers(): void {
    this.passengers.controls.forEach((control, index) => {
      control.get('seatNumber')?.setValue(this.selectedSeats()[index] ?? '', { emitEvent: false });
    });
    this.updateFareBreakdown();
  }

  private syncSeatStatuses(): void {
    const selected = new Set(this.selectedSeats());
    this.layout.update((seats) => seats.map((seat) => {
      if (seat.status === 'Booked' || seat.status === 'Unavailable') return seat;
      return { ...seat, status: selected.has(seat.seatNumber) ? 'Selected' : 'Available' };
    }));
  }

  async refreshLayout(): Promise<void> {
    const bus = this.bus();
    if (!bus) return;
    this.layoutLoading.set(true);
    this.layoutError.set('');
    try {
      const apiSeats = await this.seats.loadLayout(bus.id, this.date);
      if (!apiSeats.length) {
        this.availableSeats = 0;
        this.layout.set([]);
        this.layoutError.set('No seat layout is available for this trip.');
        return;
      }
      this.layout.set(apiSeats);
      this.availableSeats = apiSeats.filter((seat) =>
        seat.status === 'Available' || seat.status === 'Selected',
      ).length;
      this.setPassengerCount(this.passengerCount());
    } catch {
      this.availableSeats = 0;
      this.layout.set([]);
      this.layoutError.set('Unable to load seat availability. Please retry before booking.');
    } finally {
      this.layoutLoading.set(false);
    }
  }

  proceedToPassengers(): void {
    const bus = this.bus();
    if (!bus) return;
    if (this.layoutLoading() || this.layoutError() ||
      !this.seats.isSelectionValid(bus, this.passengerCount())) {
      return;
    }
    this.syncPassengerControls();
    this.step.set('passengers');
  }

  proceedToReview(): void {
    this.passengerForm.markAllAsTouched();
    if (this.passengerForm.invalid) return;
    this.updateFareBreakdown();
    const selected = this.selectedSeats();
    const seatsValid = selected.length === this.passengerCount()
      && new Set(selected).size === selected.length
      && selected.every((seat) =>
        this.passengers.controls.some((control) =>
          control.get('seatNumber')?.value === seat,
        ),
      );
    if (!seatsValid) return;
    this.step.set('review');
  }

  updateFareBreakdown(): void {
    const bus = this.bus();
    if (!bus) {
      this.fareBreakdown.set(null);
      return;
    }
    const price = this.pricing.findApplicablePrice(bus.busType, this.start, this.destination);
    if (!price) {
      this.fareBreakdown.set(null);
      return;
    }
    const passengerBreakdown: BookingPassenger[] = this.passengers.controls.map((control, index) => {
      const value = control.getRawValue();
      const age = Number(value.age) || 0;
      const fare = this.pricing.calculateFare(price.baseFare, price.taxPercentage, 0, age);
      return {
        name: value.name,
        age,
        seatNumber: value.seatNumber || this.selectedSeats()[index] || '',
        contactNumber: value.contactNumber,
        email: value.email,
        fare,
      };
    });
    const totals = passengerBreakdown.reduce(
      (acc, passenger) => ({
        base: acc.base + passenger.fare.baseFare,
        discounts: acc.discounts + passenger.fare.discountAmount,
        taxes: acc.taxes + passenger.fare.taxAmount,
      }),
      { base: 0, discounts: 0, taxes: 0 },
    );
    const additional = price.additionalCharges * passengerBreakdown.length > 0 ? price.additionalCharges : 0;
    this.fareBreakdown.set({
      passengers: passengerBreakdown,
      totalBaseFare: totals.base,
      totalAgeDiscounts: totals.discounts,
      totalTaxes: totals.taxes,
      additionalCharges: additional,
      grandTotal: totals.base - totals.discounts + totals.taxes + additional,
    });
  }

  async confirmBooking(): Promise<void> {
    const bus = this.bus();
    const journey = this.journey();
    if (!bus || !journey) return;
    if (bus.status !== 'Active') return;
    if (this.layoutLoading() || this.layoutError() ||
      !this.seats.isSelectionValid(bus, this.passengerCount())) return;
    this.passengerForm.markAllAsTouched();
    if (this.passengerForm.invalid) return;
    this.updateFareBreakdown();
    const breakdown = this.fareBreakdown();
    if (!breakdown) return;
    if (!window.confirm('Confirm this booking and mark the selected seats as booked?')) return;

    const scheduleId = this.seats.scheduleId();
    if (!scheduleId) return;
    const booking = await this.bookings.createBooking({ ...journey, scheduleId }, breakdown.passengers, breakdown);
    if (!booking) return;
    void this.router.navigate(['/employee/booking/confirmation', booking.id]);
  }

  changeSeats(): void {
    this.step.set('seats');
  }

  get employeeName(): string {
    return this.auth.currentUser()?.displayName ?? 'Employee';
  }

  resetJourney(): void {
    this.seats.setSelectedSeats([]);
    void this.router.navigate(['/employee/enquiry']);
  }
}
