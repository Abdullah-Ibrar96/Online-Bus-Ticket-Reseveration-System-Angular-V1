export type BusType = 'Express' | 'Luxury' | 'Volvo A/C' | 'Volvo Non-A/C';
export type RecordStatus = 'Active' | 'Inactive';

export interface BusStop {
  stopName: string;
  stopOrder: number;
  distanceFromStart?: number;
}

export interface Bus {
  id: string;
  busNumber: string;
  identificationCode: string;
  name: string;
  busType: BusType;
  startingLocation: string;
  destinationLocation: string;
  intermediateStops: BusStop[];
  distance: number;
  departureTime: string;
  arrivalTime: string;
  totalSeats: number;
  availableSeats: number;
  status: RecordStatus;
}

export interface EmployeeAccount {
  employeeId: string;
  identificationCode: string;
  name: string;
  age: number;
  gender: 'Male' | 'Female' | 'Other';
  qualification: string;
  location: string;
  contactNumber: string;
  email: string;
  residentialAddress: string;
  username: string;
  password?: string;
  status: RecordStatus;
  createdDate: string;
}

export interface Price {
  id: string;
  effectiveFrom?: string;
  startingLocation: string;
  destinationLocation: string;
  distance: number;
  busType: BusType;
  baseFare: number;
  taxPercentage: number;
  additionalCharges: number;
  status: RecordStatus;
}

export interface FarePreview {
  baseFare: number;
  ageCategory: string;
  discountPercentage: number;
  discountAmount: number;
  taxAmount: number;
  finalFare: number;
}
