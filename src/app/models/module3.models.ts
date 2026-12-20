import { Bus, BusType, FarePreview, RecordStatus } from './module2.models';

export interface EnquiryRequest {
  startingLocation: string;
  destinationLocation: string;
  travelDate: string;
  departureTime: string;
}

export interface BusSearchResult {
  bus: Bus;
  scheduleId: string;
  journeyDistance: number;
  baseFare: number | null;
  availableSeats: number;
  arrivalTime: string;
}

export interface JourneyDetails {
  busId: string;
  scheduleId?: string;
  busNumber: string;
  busType: BusType;
  startingLocation: string;
  destinationLocation: string;
  travelDate: string;
  departureTime: string;
  arrivalTime: string;
  journeyDistance: number;
}

export interface Seat {
  seatNumber: string;
  status: 'Available' | 'Selected' | 'Booked' | 'Unavailable';
  row: number;
  column: number;
}

export interface SeatSelection {
  busId: string;
  seatNumbers: string[];
}

export interface Passenger {
  name: string;
  age: number;
  seatNumber: string;
  contactNumber: string;
  email: string;
}

export interface BookingPassenger extends Passenger {
  fare: FarePreview;
}

export interface FareBreakdown {
  passengers: BookingPassenger[];
  totalBaseFare: number;
  totalAgeDiscounts: number;
  totalTaxes: number;
  additionalCharges: number;
  grandTotal: number;
}

export interface Booking {
  id: string;
  bookingReference: string;
  busId: string;
  identificationCode?: string;
  journey: JourneyDetails;
  passengers: BookingPassenger[];
  selectedSeats: string[];
  fareBreakdown: FareBreakdown;
  totalAmount: number;
  status: 'Confirmed' | 'Cancelled';
  createdDate: string;
  employeeId: string;
}

export interface BookingSummary {
  booking: Booking;
  busStatus: RecordStatus;
}

export interface TicketDetails {
  booking: Booking;
  bookingReference: string;
  ticketId: string;
}

export interface CancellationRecord {
  id: string;
  cancellationReference: string;
  bookingId: string;
  bookingReference: string;
  customerName: string;
  cancellationDate: string;
  originalAmount: number;
  deductionPercentage: number;
  deductionAmount: number;
  refundAmount: number;
  status: 'Cancelled';
}

export interface RefundSummary {
  cancellationDate: string;
  travelDate: string;
  deductionPercentage: number;
  deductionAmount: number;
  refundAmount: number;
  policyLabel: string;
  eligible: boolean;
  reason?: string;
}

export interface SearchFilters {
  startingLocation: string;
  destinationLocation: string;
  customerName: string;
  customerAge: number | null;
  travelDate: string;
  departureTime: string;
  busNumber: string;
  status: '' | 'Confirmed' | 'Cancelled';
}
