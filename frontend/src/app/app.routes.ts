import { Routes } from '@angular/router';

import { Login } from './pages/auth/login/login';
import { Dashboard as AdminDashboard } from './pages/admin/dashboard/dashboard';
import { Dashboard as PacienteDashboard } from './pages/paciente/dashboard/dashboard';

import { authGuard } from './core/guards/auth-guard';
import { roleGuard } from './core/guards/role-guard';
import { ListaMedicos } from './pages/medicos/lista-medicos/lista-medicos';

export const routes: Routes = [

  {
    path: 'admin/medicos',
    component: ListaMedicos,
    canActivate: [authGuard, roleGuard],
    data: { rol: 'ADMIN' }
  },
  {
    path: 'admin/pacientes',
    loadComponent: () =>
      import('./pages/pacientes/lista-pacientes/lista-pacientes')
        .then(m => m.ListaPacientes),
    canActivate: [authGuard, roleGuard],
    data: { rol: 'ADMIN' }
  },
  {
    path: 'admin/citas',
    loadComponent: () =>
      import('./pages/citas/lista-citas/lista-citas')
        .then(m => m.ListaCitas),
    canActivate: [authGuard, roleGuard],
    data: { rol: 'ADMIN' }
  },

  // Login público
  {
    path: 'login',
    component: Login
  },

  // Panel de administrador
  {
    path: 'admin/dashboard',
    component: AdminDashboard,
    canActivate: [authGuard, roleGuard],
    data: { rol: 'ADMIN' }
  },

  // Panel de paciente
  {
    path: 'paciente/dashboard',
    component: PacienteDashboard,
    canActivate: [authGuard, roleGuard],
    data: { rol: 'USER' }
  },

  // Ruta inicial
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full'
  },

  // Ruta desconocida
  {
    path: '**',
    redirectTo: 'login'
  }

];