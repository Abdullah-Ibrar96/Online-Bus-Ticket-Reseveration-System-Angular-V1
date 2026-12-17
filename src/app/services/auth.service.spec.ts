import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  let service: AuthService;

  beforeEach(() => {
    vi.useFakeTimers();
    TestBed.configureTestingModule({ providers: [AuthService] });
    service = TestBed.inject(AuthService);
  });

  afterEach(() => {
    TestBed.resetTestingModule();
    vi.useRealTimers();
  });

  it('authenticates the demo administrator and keeps their role in session state', async () => {
    const login = service.login('admin', 'Admin@123');
    await vi.advanceTimersByTimeAsync(650);

    await expect(login).resolves.toMatchObject({ role: 'admin', displayName: 'Alex Morgan' });
    expect(service.currentUser()?.role).toBe('admin');
  });

  it('rejects invalid credentials without changing the current user', async () => {
    const login = service.login('admin', 'incorrect');
    await vi.advanceTimersByTimeAsync(650);

    await expect(login).resolves.toBeNull();
    expect(service.currentUser()).toBeNull();
  });

  it('clears the current user on logout', async () => {
    const login = service.login('employee', 'Travel@123');
    await vi.advanceTimersByTimeAsync(650);
    await login;

    service.logout();

    expect(service.currentUser()).toBeNull();
  });
});
