import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Booking, CancellationRecord, RefundSummary } from '../../../models/module3.models';
import { BookingService } from '../../../services/booking.service';
import { CancellationService } from '../../../services/cancellation.service';
import { RefundService } from '../../../services/refund.service';
import { PageHeaderComponent } from '../../../shared/page-header/page-header.component';

@Component({
  selector: 'app-ticket-cancellation-page',
  imports: [CommonModule, ReactiveFormsModule, RouterLink, PageHeaderComponent],
  templateUrl: './ticket-cancellation.page.html',
  styleUrl: './ticket-cancellation.page.scss',
})
export class TicketCancellationPage {
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly bookings = inject(BookingService);
  private readonly refunds = inject(RefundService);
  private readonly cancellations = inject(CancellationService);

  readonly booking = signal<Booking | null>(null);
  readonly refund = signal<RefundSummary | null>(null);
  readonly error = signal('');
  readonly modalOpen = signal(false);
  readonly cancellation = signal<CancellationRecord | null>(null);

  readonly form = this.fb.nonNullable.group({
    reference: ['', Validators.required],
  });

  constructor() {
    const reference = this.route.snapshot.queryParamMap.get('reference');
    if (reference) {
      this.form.patchValue({ reference });
      this.search();
    }
  }

  async search(): Promise<void> {
    this.form.markAllAsTouched();
    this.error.set('');
    this.cancellation.set(null);
    if (this.form.invalid) return;
    const found = await this.bookings.findByReference(this.form.controls.reference.value);
    if (!found) {
      this.booking.set(null);
      this.refund.set(null);
      this.error.set('No booking was found for that reference.');
      return;
    }
    this.booking.set(found);
    this.calculateRefund();
  }

  async calculateRefund(): Promise<void> {
    const found = this.booking();
    if (!found) return;
    if (found.status !== 'Confirmed') {
      this.refund.set(null);
      return;
    }
    this.refund.set(await this.refunds.calculate(found.id));
  }

  openConfirmation(): void {
    if (this.booking()?.status !== 'Confirmed' || !this.refund()?.eligible) return;
    this.modalOpen.set(true);
  }

  async confirmCancellation(): Promise<void> {
    const found = this.booking();
    if (!found) return;
    const record = await this.cancellations.cancel(found.id);
    this.modalOpen.set(false);
    if (!record) {
      this.error.set('The booking could not be cancelled. It may already be cancelled or the refund date is invalid.');
      return;
    }
    this.cancellation.set(record);
    this.booking.set(this.bookings.getById(found.id) ?? null);
  }

  reset(): void {
    this.form.reset({ reference: '' });
    this.booking.set(null);
    this.refund.set(null);
    this.error.set('');
    this.cancellation.set(null);
  }

  get existingCancellation(): CancellationRecord | undefined {
    const found = this.booking();
    return found ? this.cancellations.getByBookingId(found.id) : undefined;
  }

  returnToSearch(): void {
    void this.router.navigate(['/employee/search']);
  }
}
