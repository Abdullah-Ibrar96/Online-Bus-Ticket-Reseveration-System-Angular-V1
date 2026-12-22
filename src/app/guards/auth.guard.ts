import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { UserRole } from '../models/app.models';

function dashboardFor(role: UserRole): string {
  return role === 'admin' ? '/admin/dashboard' : role === 'employee' ? '/employee/dashboard' : '/';
}

export const roleGuard: CanActivateFn = async (route) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const user = auth.currentUser() ?? await auth.loadCurrentUser();
  const expectedRole = route.data['role'] as UserRole | undefined;

  if (!user) {
    return router.createUrlTree(['/login']);
  }

  if (expectedRole && user.role !== expectedRole) {
    return router.parseUrl(dashboardFor(user.role));
  }

  return true;
};

export const unauthenticatedGuard: CanActivateFn = async () => {
  const auth = inject(AuthService);
  const user = auth.currentUser() ?? await auth.loadCurrentUser();
  return user ? inject(Router).parseUrl(dashboardFor(user.role)) : true;
};
