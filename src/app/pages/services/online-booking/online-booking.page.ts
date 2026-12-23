import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

@Component({
  selector: 'app-online-booking-page',
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './online-booking.page.html',
  styleUrl: './online-booking.page.scss',
})
export class OnlineBookingPage {
  private readonly formBuilder = inject(FormBuilder);
  private readonly router = inject(Router);

  readonly submitted = signal(false);

  readonly bookingForm = this.formBuilder.nonNullable.group({
    startingLocation: ['', Validators.required],
    destinationLocation: ['', Validators.required],
    travelDate: ['', Validators.required],
  });

  search(): void {
    if (this.bookingForm.invalid) {
      this.bookingForm.markAllAsTouched();
      return;
    }
    this.submitted.set(true);
  }

  swapLocations(): void {
    const starting = this.bookingForm.controls.startingLocation.value;
    const destination = this.bookingForm.controls.destinationLocation.value;
    this.bookingForm.controls.startingLocation.setValue(destination);
    this.bookingForm.controls.destinationLocation.setValue(starting);
  }
}
