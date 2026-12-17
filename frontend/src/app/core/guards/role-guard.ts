import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Auth } from '../services/auth';

export const roleGuard: CanActivateFn = (route, state) => {

  const authService = inject(Auth);
  const router = inject(Router);

  const rol = authService.obtenerRol();
  const rolPermitido = route.data['rol'];

  if (rol === rolPermitido) {
    return true;
  }

  if (rol === 'ADMIN') {
    router.navigate(['/admin/dashboard']);
  } else if (rol === 'USER') {
    router.navigate(['/paciente/dashboard']);
  } else {
    router.navigate(['/login']);
  }

  return false;
};