import { TestBed } from '@angular/core/testing';
import {
  ActivatedRouteSnapshot,
  GuardResult,
  Router,
  RouterStateSnapshot,
  UrlTree,
  provideRouter,
} from '@angular/router';
import { firstValueFrom, isObservable, Observable } from 'rxjs';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { UserRole } from '../models/app.models';
import { AuthService } from '../services/auth.service';
import { roleGuard, unauthenticatedGuard } from './auth.guard';

describe('authentication route guards', () => {
  let auth: AuthService;
  let router: Router;
  const state = { url: '/admin/dashboard' } as RouterStateSnapshot;

  async function resolveGuardResult(
    result: GuardResult | Promise<GuardResult> | Observable<GuardResult>,
  ): Promise<GuardResult> {
    return isObservable(result) ? firstValueFrom(result) : result;
  }

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    auth = TestBed.inject(AuthService);
    router = TestBed.inject(Router);
  });

  afterEach(() => TestBed.resetTestingModule());

  async function canActivate(role: UserRole): Promise<GuardResult> {
    const route = new ActivatedRouteSnapshot();
    Object.assign(route, { data: { role } });
    const result = TestBed.runInInjectionContext(() => roleGuard(route, state));
    return resolveGuardResult(result);
  }

  it('redirects an unauthenticated visitor to login', async () => {
    const decision = await canActivate('admin');

    expect(decision).toBeInstanceOf(UrlTree);
    if (decision instanceof UrlTree) {
      expect(router.serializeUrl(decision)).toBe('/login');
    }
  });

  it('redirects an authenticated user to their own dashboard when the role does not match', async () => {
    auth.currentUser.set({
      id: 'USR-002',
      username: 'employee',
      displayName: 'Jamie Rivera',
      role: 'employee',
      title: 'Booking Officer',
    });

    const decision = await canActivate('admin');

    expect(decision).toBeInstanceOf(UrlTree);
    if (decision instanceof UrlTree) {
      expect(router.serializeUrl(decision)).toBe('/employee/dashboard');
    }
  });

  it('allows the matching role and redirects authenticated visitors away from login', async () => {
    auth.currentUser.set({
      id: 'USR-001',
      username: 'admin',
      displayName: 'Alex Morgan',
      role: 'admin',
      title: 'System Administrator',
    });

    expect(await canActivate('admin')).toBe(true);

    const loginDecision = await resolveGuardResult(
      TestBed.runInInjectionContext(() =>
        unauthenticatedGuard(new ActivatedRouteSnapshot(), state),
      ),
    );
    expect(loginDecision).toBeInstanceOf(UrlTree);
    if (loginDecision instanceof UrlTree) {
      expect(router.serializeUrl(loginDecision)).toBe('/admin/dashboard');
    }
  });
});
