import { Bus, EmployeeAccount, Price } from '../models/module2.models';

export const MOCK_BUSES: Bus[] = [
  {
    id: 1,
    busNumber: 'SRT-101',
    identificationCode: '10241',
    name: 'Coastal Express',
    busType: 'Express',
    startingLocation: 'Colombo',
    destinationLocation: 'Galle',
    intermediateStops: [
      { stopName: 'Kalutara', stopOrder: 1, distanceFromStart: 43 },
      { stopName: 'Ambalangoda', stopOrder: 2, distanceFromStart: 86 },
    ],
    distance: 116,
    departureTime: '06:30',
    arrivalTime: '09:15',
    totalSeats: 52,
    availableSeats: 38,
    status: 'Active',
  },
  {
    id: 2,
    busNumber: 'SRT-204',
    identificationCode: '20482',
    name: 'Hill Country',
    busType: 'Luxury',
    startingLocation: 'Colombo',
    destinationLocation: 'Kandy',
    intermediateStops: [{ stopName: 'Kegalle', stopOrder: 1, distanceFromStart: 78 }],
    distance: 115,
    departureTime: '08:00',
    arrivalTime: '10:45',
    totalSeats: 40,
    availableSeats: 29,
    status: 'Active',
  },
];

export const MOCK_EMPLOYEES: EmployeeAccount[] = [
  {
    employeeId: 1,
    identificationCode: '610241',
    name: 'Nimal Perera',
    age: 34,
    gender: 'Male',
    qualification: 'Diploma in Transport Management',
    location: 'Colombo',
    contactNumber: '0771234567',
    email: 'nimal@srtravel.lk',
    residentialAddress: 'No. 18, Galle Road, Colombo',
    username: 'nimal.perera',
    status: 'Active',
    createdDate: '2025-11-12',
  },
];

export const MOCK_PRICES: Price[] = [
  {
    id: 1,
    startingLocation: 'Colombo',
    destinationLocation: 'Galle',
    distance: 116,
    busType: 'Express',
    baseFare: 1850,
    taxPercentage: 8,
    additionalCharges: 100,
    status: 'Active',
  },
];
