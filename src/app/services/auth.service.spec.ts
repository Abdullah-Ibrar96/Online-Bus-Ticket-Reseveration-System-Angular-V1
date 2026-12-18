import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  let service: AuthService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [AuthService, provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(AuthService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('authenticates a user returned by the API', async () => {
    const login = service.login('employee', 'password');
    const request = http.expectOne((candidate) => candidate.url.endsWith('/auth/login'));
    expect(request.request.method).toBe('POST');
    request.flush({
      user: {
        id: 'USR-002',
        username: 'employee',
        displayName: 'Employee',
        role: 'employee',
        title: 'Booking Officer',
      },
    });

    await expect(login).resolves.toMatchObject({ role: 'employee' });
  });

  it('clears the current user on logout', async () => {
    service.currentUser.set({
      id: 'USR-002',
      username: 'employee',
      displayName: 'Employee',
      role: 'employee',
      title: 'Booking Officer',
    });
    const logout = service.logout();
    http.expectOne((candidate) => candidate.url.endsWith('/auth/logout')).flush({});
    await logout;
    expect(service.currentUser()).toBeNull();
  });
});
