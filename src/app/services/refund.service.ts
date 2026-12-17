import { Injectable } from '@angular/core';
import { RefundSummary } from '../models/module3.models';

@Injectable({ providedIn: 'root' })
export class RefundService {
  calculate(ticketAmount: number, travelDate: string, cancellationDate = new Date().toISOString().slice(0, 10)): RefundSummary {
    if (!Number.isFinite(ticketAmount) || ticketAmount < 0) {
      return this.invalidRefund(travelDate, cancellationDate, 'The ticket amount is invalid.');
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(travelDate) || !this.validCalendarDate(travelDate)) {
      return this.invalidRefund(travelDate, cancellationDate, 'The travel date is invalid.');
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(cancellationDate) || !this.validCalendarDate(cancellationDate)) {
      return this.invalidRefund(travelDate, cancellationDate, 'The cancellation date is invalid.');
    }

    const travel = this.calendarDate(travelDate);
    const cancellation = this.calendarDate(cancellationDate);
    const daysBeforeTravel = Math.round((travel - cancellation) / 86400000);

    if (daysBeforeTravel < 0) {
      return this.invalidRefund(travelDate, cancellationDate, 'Cancellation cannot occur after the travel date.');
    }

    let deductionPercentage = 30;
    let policyLabel = 'On travel day';
    if (daysBeforeTravel >= 2) {
      deductionPercentage = 0;
      policyLabel = 'Before 2 days';
    } else if (daysBeforeTravel === 1) {
      deductionPercentage = 15;
      policyLabel = '1 day before';
    }

    const deductionAmount = ticketAmount * deductionPercentage / 100;
    return {
      cancellationDate,
      travelDate,
      deductionPercentage,
      deductionAmount,
      refundAmount: ticketAmount - deductionAmount,
      policyLabel,
      eligible: true,
    };
  }

  private invalidRefund(travelDate: string, cancellationDate: string, reason: string): RefundSummary {
    return {
      cancellationDate,
      travelDate,
      deductionPercentage: 0,
      deductionAmount: 0,
      refundAmount: 0,
      policyLabel: 'Not applicable',
      eligible: false,
      reason,
    };
  }

  private calendarDate(value: string): number {
    const [year, month, day] = value.split('-').map(Number);
    return Date.UTC(year, month - 1, day);
  }

  private validCalendarDate(value: string): boolean {
    const [year, month, day] = value.split('-').map(Number);
    const date = new Date(Date.UTC(year, month - 1, day));
    return date.getUTCFullYear() === year &&
      date.getUTCMonth() === month - 1 &&
      date.getUTCDate() === day;
  }
}
