import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { AuthStorageService } from '../services/auth-storage.service';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';

const AUTH_PATHS = ['/auth/login', '/auth/register'];

export const authInterceptor: HttpInterceptorFn = (request, next) => {
  const storage = inject(AuthStorageService);
  const router = inject(Router);

  const isAuthEndpoint = AUTH_PATHS.some((path) => request.url.includes(path));
  const token = storage.getToken();

  const authorized =
    token && !isAuthEndpoint
      ? request.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
      : request;

  return next(authorized).pipe(
    catchError((error: unknown) => {
      // 401 = token vencido, invalido o usuario eliminado. 403 NO se toca:
      // significa "autenticado sin permisos" y debe mostrar un mensaje.
      if (error instanceof HttpErrorResponse && error.status === 401 && !isAuthEndpoint) {
        storage.clear();
        void router.navigate(['/login'], {
          queryParams: { redirect: router.routerState.snapshot.url },
        });
      }
      return throwError(() => error);
    }),
  );
};
