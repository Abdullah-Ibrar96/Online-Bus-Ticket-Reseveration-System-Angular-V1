import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuthService } from '../../services/auth.service';

interface LocationOption { name: string; type: string }
interface BusResult {
  scheduleId: string; busId: string; busNumber: string; busName: string; busType: string;
  departureDateTime: string; arrivalDateTime: string; startingLocation: string;
  destinationLocation: string; journeyDistance: number; totalFare: number;
  availableSeats: number; baseFare: number; taxPercentage: number; additionalCharges: number;
}
interface DiscountRule { ageCategory: string; minimumAge: number; maximumAge: number; discountPercentage: number; description: string }

@Component({
  selector: 'app-landing-page',
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './landing.page.html',
  styleUrl: './landing.page.scss',
})
export class LandingPage {
  private readonly http = inject(HttpClient);
  private readonly formBuilder = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly locations = signal<LocationOption[]>([]);
  readonly results = signal<BusResult[]>([]);
  readonly discountRules = signal<DiscountRule[]>([]);
  readonly searching = signal(false);
  readonly searched = signal(false);
  readonly registerOpen = signal(false);
  readonly registering = signal(false);
  readonly registrationError = signal('');
  readonly passengerAge = signal(30);

  readonly searchForm = this.formBuilder.nonNullable.group({
    startingLocation: ['', Validators.required],
    destinationLocation: ['', Validators.required],
    travelDate: ['', Validators.required],
    busType: ['any'],
  });

  readonly registerForm = this.formBuilder.nonNullable.group({
    displayName: ['', Validators.required],
    username: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    age: [30, [Validators.required, Validators.min(1), Validators.max(120)]],
    password: ['', [Validators.required, Validators.minLength(8)]],
  });

  constructor() {
    void this.loadLocations();
    void this.loadDiscountRules();
  }

  async loadLocations(): Promise<void> {
    this.locations.set(await firstValueFrom(this.http.get<LocationOption[]>(`${environment.apiBaseUrl}/locations`)).catch(() => []));
  }

  async loadDiscountRules(): Promise<void> {
    this.discountRules.set(await firstValueFrom(this.http.get<DiscountRule[]>(`${environment.apiBaseUrl}/fares/discount-rules`)).catch(() => []));
  }

  async search(): Promise<void> {
    if (this.searchForm.invalid) {
      this.searchForm.markAllAsTouched();
      return;
    }
    const value = this.searchForm.getRawValue();
    this.searching.set(true);
    this.searched.set(true);
    try {
      const response = await firstValueFrom(this.http.post<BusResult[]>(`${environment.apiBaseUrl}/enquiries/search`, {
        startingLocation: value.startingLocation,
        destinationLocation: value.destinationLocation,
        travelDate: value.travelDate,
        page: 1,
        pageSize: 20,
        sortBy: 'departureTime',
      }));
      const preference = value.busType.toLowerCase();
      this.results.set(response.filter(bus =>
        (preference === 'any' || bus.busType.toLowerCase().includes(preference))
      ));
    } catch {
      this.results.set([]);
    } finally {
      this.searching.set(false);
    }
  }

  discountForAge(age: number): DiscountRule | undefined {
    return this.discountRules().find(rule => age >= rule.minimumAge && age <= rule.maximumAge);
  }

  async register(): Promise<void> {
    this.registrationError.set('');
    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      return;
    }
    this.registering.set(true);
    const value = this.registerForm.getRawValue();
    try {
      const user = await this.auth.register(value.displayName, value.username, value.email, value.age, value.password);
      if (!user) {
        this.registrationError.set('Registration failed. The username may already be in use.');
        return;
      }
      const loggedIn = await this.auth.login(value.username, value.password, 'customer');
      if (loggedIn) await this.router.navigateByUrl('/');
    } finally {
      this.registering.set(false);
    }
  }

  swapLocations(): void {
    const starting = this.searchForm.controls.startingLocation.value;
    const destination = this.searchForm.controls.destinationLocation.value;
    this.searchForm.controls.startingLocation.setValue(destination);
    this.searchForm.controls.destinationLocation.setValue(starting);
  }

  formatTime(value: string): string {
    const date = new Date(value);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }
}
