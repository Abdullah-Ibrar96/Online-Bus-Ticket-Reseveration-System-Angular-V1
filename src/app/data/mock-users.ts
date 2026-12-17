import { DemoAccount, User } from '../models/app.models';

export const MOCK_USERS: readonly (DemoAccount & { user: User })[] = [
  {
    username: 'admin',
    password: 'Admin@123',
    label: 'Administrator',
    role: 'admin',
    user: {
      id: 'USR-001',
      username: 'admin',
      displayName: 'Alex Morgan',
      role: 'admin',
      title: 'System Administrator',
    },
  },
  {
    username: 'employee',
    password: 'Travel@123',
    label: 'Employee',
    role: 'employee',
    user: {
      id: 'USR-002',
      username: 'employee',
      displayName: 'Jamie Rivera',
      role: 'employee',
      title: 'Booking Officer',
    },
  },
];
