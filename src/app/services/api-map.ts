import { User } from '../models/app.models';
import { Bus, BusStop, BusType, EmployeeAccount, Price, RecordStatus } from '../models/module2.models';
import { Booking, BookingPassenger, BusSearchResult, CancellationRecord, RefundSummary, Seat } from '../models/module3.models';

export interface ApiUser {
  id: string;
  username: string;
  displayName: string;
  role: string;
  title?: string | null;
}

export interface ApiBusStop {
  stopName: string;
  stopOrder: number;
  distanceFromStart: number;
}

export interface ApiBus {
  id: string;
  busNumber: string;
  identificationCode: string;
  name: string;
  busType: string;
  startingLocation: string;
  destinationLocation: string;
  distance: number;
  departureTime: string;
  arrivalTime: string;
  totalSeats: number;
  availableSeats: number;
  status: string;
  stops?: ApiBusStop[];
}

export interface ApiEmployee {
  employeeId: string;
  identificationCode: string;
  name: string;
  age: number | null;
  gender: string | null;
  qualification: string | null;
  location: string | null;
  contactNumber: string | null;
  email: string | null;
  residentialAddress: string | null;
  username: string;
  status: string;
}

export interface ApiPrice {
  id: string;
  startingLocation: string;
  destinationLocation: string;
  distance: number;
  busType: string;
  baseFare: number;
  taxPercentage: number;
  additionalCharges: number;
  status: string;
  effectiveFrom: string;
  effectiveTo?: string | null;
}

export interface ApiPassengerFare {
  passengerName: string;
  age: number;
  seatNumber: string;
  baseFare: number;
  ageCategory: string;
  discountPercentage: number;
  discountAmount: number;
  taxAmount: number;
  additionalCharges: number;
  finalFare: number;
}

export interface ApiBooking {
  id: string;
  bookingReference: string;
  busId: string;
  busScheduleId: string;
  startingLocation: string;
  destinationLocation: string;
  travelDate: string;
  journeyDistance: number;
  departureTime: string;
  arrivalTime: string;
  totalAmount: number;
  status: string;
  employeeId: string;
  createdAt: string;
  passengers: ApiPassengerFare[];
  busNumber?: string;
  busType?: string;
}

export interface ApiTicket {
  bookingId: string;
  bookingReference: string;
  bookingDate: string;
  bookingStatus: string;
  busNumber: string;
  identificationCode: string;
  busType: string;
  startingLocation: string;
  destinationLocation: string;
  travelDate: string;
  departureTime: string;
  arrivalTime: string;
  journeyDistance: number;
  totalBookingAmount: number;
  passengers: ApiPassengerFare[];
}

export interface ApiEnquiryResult {
  scheduleId: string;
  busId: string;
  busNumber: string;
  identificationCode: string;
  busName: string;
  busType: string;
  startingLocation: string;
  destinationLocation: string;
  departureDateTime: string;
  arrivalDateTime: string;
  journeyDistance: number;
  baseFare: number;
  availableSeats: number;
  totalSeats: number;
  status: string;
}

export interface ApiSeatAvailability {
  busId: string;
  scheduleId?: string | null;
  seats: Array<{ seatNumber: string; status: string; isAvailable: boolean }>;
}

export interface ApiCancellation {
  id: string;
  cancellationReference: string;
  bookingId: string;
  cancellationDate: string;
  originalAmount: number;
  deductionPercentage: number;
  deductionAmount: number;
  refundAmount: number;
}

export interface ApiCancellationPreview {
  bookingId: string;
  travelDate: string;
  deductionPercentage: number;
  deductionAmount: number;
  refundAmount: number;
}

export function mapUser(user: ApiUser): User {
  return {
    id: user.id,
    username: user.username,
    displayName: user.displayName,
    role: user.role === 'admin' ? 'admin' : user.role === 'customer' ? 'customer' : 'employee',
    title: user.title ?? '',
  };
}

export function clock(value: string): string {
  const time = value.includes('T') ? value.split('T')[1] : value;
  return time.slice(0, 5);
}

export function dateOnly(value: string): string {
  return value.slice(0, 10);
}

export function uiStatus(value: string): RecordStatus {
  return value.toLowerCase() === 'inactive' ? 'Inactive' : 'Active';
}

export function apiStatus(value: string): 'active' | 'inactive' {
  return value.toLowerCase() === 'inactive' ? 'inactive' : 'active';
}

export function bookingStatus(value: string): 'Confirmed' | 'Cancelled' {
  return value.toLowerCase() === 'cancelled' ? 'Cancelled' : 'Confirmed';
}

export function mapBus(bus: ApiBus): Bus {
  return {
    id: bus.id,
    busNumber: bus.busNumber,
    identificationCode: bus.identificationCode,
    name: bus.name,
    busType: bus.busType as BusType,
    startingLocation: bus.startingLocation,
    destinationLocation: bus.destinationLocation,
    intermediateStops: (bus.stops ?? []).map((stop) => ({
      stopName: stop.stopName,
      stopOrder: stop.stopOrder,
      distanceFromStart: stop.distanceFromStart,
    })),
    distance: bus.distance,
    departureTime: clock(bus.departureTime),
    arrivalTime: clock(bus.arrivalTime),
    totalSeats: bus.totalSeats,
    availableSeats: bus.availableSeats,
    status: uiStatus(bus.status),
  };
}

export function toBusRequest(bus: Omit<Bus, 'id'>) {
  return {
    busNumber: bus.busNumber,
    identificationCode: bus.identificationCode,
    name: bus.name,
    busType: bus.busType,
    startingLocation: bus.startingLocation,
    destinationLocation: bus.destinationLocation,
    distance: bus.distance,
    departureTime: bus.departureTime,
    arrivalTime: bus.arrivalTime,
    totalSeats: bus.totalSeats,
    availableSeats: bus.availableSeats,
    stops: bus.intermediateStops.map((stop: BusStop) => ({
      stopName: stop.stopName,
      stopOrder: stop.stopOrder,
      distanceFromStart: stop.distanceFromStart && stop.distanceFromStart > 0 ? stop.distanceFromStart : 0.01,
    })),
  };
}

export function mapEmployee(employee: ApiEmployee): EmployeeAccount {
  const gender = employee.gender === 'Female' || employee.gender === 'Other' ? employee.gender : 'Male';
  return {
    employeeId: employee.employeeId,
    identificationCode: employee.identificationCode,
    name: employee.name,
    age: employee.age ?? 18,
    gender,
    qualification: employee.qualification ?? '',
    location: employee.location ?? '',
    contactNumber: employee.contactNumber ?? '',
    email: employee.email ?? '',
    residentialAddress: employee.residentialAddress ?? '',
    username: employee.username,
    status: uiStatus(employee.status),
    createdDate: '',
  };
}

export function toEmployeeRequest(employee: EmployeeAccount) {
  return {
    identificationCode: employee.identificationCode,
    name: employee.name,
    age: employee.age,
    gender: employee.gender,
    qualification: employee.qualification,
    location: employee.location,
    contactNumber: employee.contactNumber,
    email: employee.email,
    residentialAddress: employee.residentialAddress,
    username: employee.username,
    password: employee.password?.trim() ? employee.password : undefined,
  };
}

export function mapPrice(price: ApiPrice): Price {
  return {
    id: price.id,
    effectiveFrom: price.effectiveFrom,
    startingLocation: price.startingLocation,
    destinationLocation: price.destinationLocation,
    distance: price.distance,
    busType: price.busType as BusType,
    baseFare: price.baseFare,
    taxPercentage: price.taxPercentage,
    additionalCharges: price.additionalCharges,
    status: uiStatus(price.status),
  };
}

export function toPriceRequest(price: Omit<Price, 'id'>, effectiveFrom?: string) {
  return {
    startingLocation: price.startingLocation,
    destinationLocation: price.destinationLocation,
    distance: price.distance,
    busType: price.busType,
    baseFare: price.baseFare,
    taxPercentage: price.taxPercentage,
    additionalCharges: price.additionalCharges,
    effectiveFrom: effectiveFrom ?? new Date().toISOString(),
  };
}

function mapPassengers(passengers: ApiPassengerFare[]): BookingPassenger[] {
  return passengers.map((passenger) => ({
    name: passenger.passengerName,
    age: passenger.age,
    seatNumber: passenger.seatNumber,
    contactNumber: '',
    email: '',
    fare: {
      baseFare: passenger.baseFare,
      ageCategory: passenger.ageCategory,
      discountPercentage: passenger.discountPercentage,
      discountAmount: passenger.discountAmount,
      taxAmount: passenger.taxAmount,
      finalFare: passenger.finalFare,
    },
  }));
}

export function mapBooking(api: ApiBooking, bus?: Bus | null): Booking {
  const passengers = mapPassengers(api.passengers ?? []);
  const additional = (api.passengers ?? []).reduce((sum, passenger) => sum + passenger.additionalCharges, 0);
  return {
    id: api.id,
    bookingReference: api.bookingReference,
    busId: api.busId,
    journey: {
      busId: api.busId,
      scheduleId: api.busScheduleId,
      busNumber: api.busNumber || bus?.busNumber || '',
      busType: (api.busType || bus?.busType || 'Express') as BusType,
      startingLocation: api.startingLocation,
      destinationLocation: api.destinationLocation,
      travelDate: dateOnly(api.travelDate),
      departureTime: clock(api.departureTime),
      arrivalTime: clock(api.arrivalTime),
      journeyDistance: api.journeyDistance,
    },
    passengers,
    selectedSeats: passengers.map((passenger) => passenger.seatNumber),
    fareBreakdown: {
      passengers,
      totalBaseFare: passengers.reduce((sum, passenger) => sum + passenger.fare.baseFare, 0),
      totalAgeDiscounts: passengers.reduce((sum, passenger) => sum + passenger.fare.discountAmount, 0),
      totalTaxes: passengers.reduce((sum, passenger) => sum + passenger.fare.taxAmount, 0),
      additionalCharges: additional,
      grandTotal: api.totalAmount,
    },
    totalAmount: api.totalAmount,
    status: bookingStatus(api.status),
    createdDate: dateOnly(api.createdAt),
    employeeId: api.employeeId,
    identificationCode: bus?.identificationCode,
  };
}

export function mapTicket(api: ApiTicket): Booking {
  const passengers = mapPassengers(api.passengers ?? []);
  return {
    id: api.bookingId,
    bookingReference: api.bookingReference,
    busId: '',
    identificationCode: api.identificationCode,
    journey: {
      busId: '',
      busNumber: api.busNumber,
      busType: api.busType as BusType,
      startingLocation: api.startingLocation,
      destinationLocation: api.destinationLocation,
      travelDate: dateOnly(api.travelDate),
      departureTime: clock(String(api.departureTime)),
      arrivalTime: clock(String(api.arrivalTime)),
      journeyDistance: api.journeyDistance,
    },
    passengers,
    selectedSeats: passengers.map((passenger) => passenger.seatNumber),
    fareBreakdown: {
      passengers,
      totalBaseFare: passengers.reduce((sum, passenger) => sum + passenger.fare.baseFare, 0),
      totalAgeDiscounts: passengers.reduce((sum, passenger) => sum + passenger.fare.discountAmount, 0),
      totalTaxes: passengers.reduce((sum, passenger) => sum + passenger.fare.taxAmount, 0),
      additionalCharges: 0,
      grandTotal: api.totalBookingAmount,
    },
    totalAmount: api.totalBookingAmount,
    status: bookingStatus(api.bookingStatus),
    createdDate: dateOnly(api.bookingDate),
    employeeId: '',
  };
}

export function mapEnquiry(result: ApiEnquiryResult): BusSearchResult {
  const bus: Bus = {
    id: result.busId,
    busNumber: result.busNumber,
    identificationCode: result.identificationCode,
    name: result.busName,
    busType: result.busType as BusType,
    startingLocation: result.startingLocation,
    destinationLocation: result.destinationLocation,
    intermediateStops: [],
    distance: result.journeyDistance,
    departureTime: clock(result.departureDateTime),
    arrivalTime: clock(result.arrivalDateTime),
    totalSeats: result.totalSeats,
    availableSeats: result.availableSeats,
    status: uiStatus(result.status),
  };
  return {
    bus,
    scheduleId: result.scheduleId,
    journeyDistance: result.journeyDistance,
    baseFare: result.baseFare,
    availableSeats: result.availableSeats,
    arrivalTime: clock(result.arrivalDateTime),
  };
}

export function mapSeats(response: ApiSeatAvailability, selected: readonly string[]): Seat[] {
  return (response.seats ?? []).map((seat, index) => ({
    seatNumber: seat.seatNumber,
    status: seat.status.toLowerCase() === 'unavailable'
      ? 'Unavailable'
      : !seat.isAvailable || seat.status.toLowerCase() === 'booked'
        ? 'Booked'
        : selected.includes(seat.seatNumber) ? 'Selected' : 'Available',
    row: Math.floor(index / 4) + 1,
    column: (index % 4) + 1,
  }));
}

export function mapCancellation(record: ApiCancellation, booking?: Booking | null): CancellationRecord {
  return {
    id: record.id,
    cancellationReference: record.cancellationReference,
    bookingId: record.bookingId,
    bookingReference: booking?.bookingReference ?? '',
    customerName: booking?.passengers[0]?.name ?? '',
    cancellationDate: record.cancellationDate,
    originalAmount: record.originalAmount,
    deductionPercentage: record.deductionPercentage,
    deductionAmount: record.deductionAmount,
    refundAmount: record.refundAmount,
    status: 'Cancelled',
  };
}

export function mapRefund(preview: ApiCancellationPreview): RefundSummary {
  return {
    cancellationDate: new Date().toISOString(),
    travelDate: dateOnly(preview.travelDate),
    deductionPercentage: preview.deductionPercentage,
    deductionAmount: preview.deductionAmount,
    refundAmount: preview.refundAmount,
    policyLabel: `${preview.deductionPercentage}% deduction`,
    eligible: true,
  };
}
