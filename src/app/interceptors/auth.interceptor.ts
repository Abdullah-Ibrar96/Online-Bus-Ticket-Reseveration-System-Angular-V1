import { HttpBackend, HttpClient, HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, switchMap, throwError } from 'rxjs';
import { environment } from '../../environments/environment';
import { readCookie, TokenStore } from '../services/token-store';

export const authInterceptor: HttpInterceptorFn = (request, next) => {
  const store = inject(TokenStore);
  const backend = inject(HttpBackend);
  const csrf = readCookie('XSRF-TOKEN');
  let headers = request.headers;
  const token = store.accessToken();
  if (token) headers = headers.set('Authorization', `Bearer ${token}`);
  if (csrf) headers = headers.set('X-CSRF-TOKEN', csrf);
  const authed = request.clone({ headers, withCredentials: true });

  return next(authed).pipe(
    catchError((error: HttpErrorResponse) => {
      const skip = error.status !== 401
        || request.url.includes('/auth/login')
        || request.url.includes('/auth/refresh')
        || request.headers.has('X-Retry');
      if (skip) return throwError(() => error);

      const csrfToken = readCookie('XSRF-TOKEN');
      return new HttpClient(backend).post<{ accessToken: string }>(
        `${environment.apiBaseUrl}/auth/refresh`,
        {},
        {
          withCredentials: true,
          headers: csrfToken ? { 'X-CSRF-TOKEN': csrfToken } : {},
        },
      ).pipe(
        switchMap((response) => {
          store.set(response.accessToken);
          const retryHeaders: Record<string, string> = {
            Authorization: `Bearer ${response.accessToken}`,
            'X-Retry': '1',
          };
          const nextCsrf = readCookie('XSRF-TOKEN');
          if (nextCsrf) retryHeaders['X-CSRF-TOKEN'] = nextCsrf;
          return next(request.clone({ setHeaders: retryHeaders, withCredentials: true }));
        }),
        catchError((refreshError) => {
          store.clear();
          return throwError(() => refreshError);
        }),
      );
    }),
  );
};
