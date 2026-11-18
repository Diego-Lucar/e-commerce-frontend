import { isPlatformBrowser } from '@angular/common';
import { inject, PLATFORM_ID } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';


// Este guard protege rutas exclusivas para administradores.

// Lógica:

// Check SSR: Igual que authGuard, permite renderizar en servidor.
// Check rol ADMIN: Si el usuario tiene rol ADMIN (auth.hasRole('ADMIN')), permite el acceso.
// Redirección condicional:
// Si está autenticado pero NO es ADMIN → redirige al catálogo (/)
// Si NO está autenticado → redirige a login (/login)
// Nota importante: El interceptor maneja los 401 (token inválido/expirado) automáticamente.

const checkAdminAccess = () => {
     if (!isPlatformBrowser(inject(PLATFORM_ID))) return true;

  const auth = inject(AuthService);
  const router = inject(Router);

  if (auth.hasRole('ADMIN')) return true;

  // Autenticado pero sin permisos → al catalogo; el interceptor ya maneja el 401.
  return auth.isAuthenticated() ? router.createUrlTree(['/']) : router.createUrlTree(['/login']);
}

export const adminGuard: CanActivateFn = (_route, state) => {
  if (!isPlatformBrowser(inject(PLATFORM_ID))) return true;

  const auth = inject(AuthService);
  const router = inject(Router);

  if (auth.hasRole('ADMIN')) return true;
  if (auth.isAuthenticated()) return router.createUrlTree(['/']);

  return router.createUrlTree(['/login'], {
    queryParams: { redirect: state.url },
  });
};

export const adminChildGuard: CanActivateFn = () => checkAdminAccess();
