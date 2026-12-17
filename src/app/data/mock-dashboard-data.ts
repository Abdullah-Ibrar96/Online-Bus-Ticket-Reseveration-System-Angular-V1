import { BookingSummary, BusAvailability, DashboardStatistics } from '../models/app.models';

export const ADMIN_STATISTICS: readonly DashboardStatistics[] = [
  { label: 'Total buses', value: '24', detail: 'Across 8 active routes', icon: 'bi-bus-front', tone: 'navy' },
  { label: 'Total employees', value: '18', detail: '14 currently on duty', icon: 'bi-people', tone: 'teal' },
  { label: 'Total bookings', value: '1,284', detail: '+8.4% this month', icon: 'bi-ticket-perforated', tone: 'blue' },
  { label: 'Available seats', value: '392', detail: 'Across today’s departures', icon: 'bi-grid-3x3-gap-fill', tone: 'amber' },
];

export const EMPLOYEE_STATISTICS: readonly DashboardStatistics[] = [
  { label: 'Total bookings', value: '128', detail: 'Bookings handled by you', icon: 'bi-ticket-perforated', tone: 'navy' },
  { label: 'Today’s bookings', value: '12', detail: '2 more than yesterday', icon: 'bi-calendar2-check', tone: 'teal' },
  { label: 'Available seats', value: '392', detail: 'Across today’s departures', icon: 'bi-grid-3x3-gap-fill', tone: 'blue' },
  { label: 'Cancelled tickets', value: '6', detail: 'This month', icon: 'bi-ticket', tone: 'amber' },
];

export const RECENT_BOOKINGS: readonly BookingSummary[] = [
  { id: 'SRC-24018', passenger: 'Olivia Bennett', route: 'Colombo → Kandy', departure: '09:30 AM', bus: 'NB-2048', seats: 2, amount: 'LKR 4,800', status: 'Confirmed' },
  { id: 'SRC-24017', passenger: 'Noah Perera', route: 'Kandy → Galle', departure: '10:15 AM', bus: 'NB-1932', seats: 1, amount: 'LKR 3,200', status: 'Pending' },
  { id: 'SRC-24016', passenger: 'Ava Fernando', route: 'Colombo → Jaffna', departure: '11:00 AM', bus: 'NB-2281', seats: 3, amount: 'LKR 9,600', status: 'Confirmed' },
  { id: 'SRC-24015', passenger: 'Liam Silva', route: 'Galle → Colombo', departure: '11:45 AM', bus: 'NB-1840', seats: 1, amount: 'LKR 2,400', status: 'Cancelled' },
];

export const BUS_AVAILABILITY: readonly BusAvailability[] = [
  { bus: 'NB-2048', route: 'Colombo → Kandy', departure: '09:30 AM', totalSeats: 48, bookedSeats: 37, status: 'Boarding' },
  { bus: 'NB-1932', route: 'Kandy → Galle', departure: '10:15 AM', totalSeats: 44, bookedSeats: 29, status: 'On time' },
  { bus: 'NB-2281', route: 'Colombo → Jaffna', departure: '11:00 AM', totalSeats: 52, bookedSeats: 49, status: 'On time' },
];
