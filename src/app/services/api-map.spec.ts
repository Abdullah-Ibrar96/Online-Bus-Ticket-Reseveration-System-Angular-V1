import { describe, expect, it } from 'vitest';
import { mapSeats } from './api-map';

describe('mapSeats', () => {
  it('preserves selected, booked, and unavailable seat states', () => {
    const seats = mapSeats({
      busId: 'BUS-001',
      seats: [
        { seatNumber: '01', status: 'Available', isAvailable: true },
        { seatNumber: '02', status: 'Booked', isAvailable: false },
        { seatNumber: '03', status: 'Unavailable', isAvailable: false },
      ],
    }, ['01']);

    expect(seats.map((seat) => seat.status)).toEqual(['Selected', 'Booked', 'Unavailable']);
    expect(seats.map(({ row, column }) => [row, column])).toEqual([[1, 1], [1, 2], [1, 3]]);
  });
});
