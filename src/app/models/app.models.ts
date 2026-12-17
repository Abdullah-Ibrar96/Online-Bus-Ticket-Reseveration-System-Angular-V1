export type UserRole = 'admin' | 'employee';

export interface User {
  id: string;
  username: string;
  displayName: string;
  role: UserRole;
  title: string;
}

export interface DemoAccount {
  username: string;
  password: string;
  label: string;
  role: UserRole;
}

export interface DashboardStatistics {
  label: string;
  value: string;
  detail: string;
  icon: string;
  tone: 'navy' | 'teal' | 'amber' | 'blue';
}

export type BookingStatus = 'Confirmed' | 'Pending' | 'Cancelled';

export interface BookingSummary {
  id: string;
  passenger: string;
  route: string;
  departure: string;
  bus: string;
  seats: number;
  amount: string;
  status: BookingStatus;
}

export interface BusAvailability {
  bus: string;
  route: string;
  departure: string;
  totalSeats: number;
  bookedSeats: number;
  status: 'On time' | 'Boarding' | 'Departed';
}

export interface NavigationItem {
  label: string;
  route: string;
  icon: string;
  module?: string;
}
