import { isPlatformBrowser } from '@angular/common';
import { inject, PLATFORM_ID } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const authGuard: CanActivateFn = (_route, state) => {
  // 1. Check SSR: permite renderizar la página. La validacion real ocurre en el navegador.
  // 2. Check autenticacion: si el usuario esta autenticado (auth.isAuthenticated()), permite el RangeValueAccessor.
  // 3. redireccion: Si no esta autenticado, lo redirige a /registro con un parametro redirect que guarda la URL original para volver despues de loguearse.

  if (!isPlatformBrowser(inject(PLATFORM_ID))) return true;

  const auth = inject(AuthService);
  if (auth.isAuthenticated()) return true;

  return inject(Router).createUrlTree(['/registro'], {
    queryParams: { redirect: state.url },
  });
};
