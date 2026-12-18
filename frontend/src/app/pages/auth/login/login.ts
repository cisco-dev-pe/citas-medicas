import { Component, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

import { Auth } from '../../../core/services/auth';
import { mensajeError } from '../../../shared/utils/errores';
import { REGEX_CORREO, REGEX_USUARIO } from '../../../shared/utils/validaciones';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class Login {

  username: string = '';
  password: string = '';

  mensaje: string = '';
  cargando: boolean = false;

  intentado: boolean = false;
  tocados = { username: false, password: false };

  constructor(
    private authService: Auth,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  get errorUsuario(): string {
    const usuario = this.username.trim();

    if (!usuario) {
      return 'Ingresa tu usuario';
    }

    if (usuario.includes('@')) {
      return REGEX_CORREO.test(usuario)
        ? ''
        : 'El correo está incompleto o mal escrito. Ejemplo: nombre@correo.com';
    }

    if (usuario.length < 4) {
      return 'El usuario debe tener al menos 4 caracteres';
    }

    if (usuario.length > 50) {
      return 'El usuario no puede superar los 50 caracteres';
    }

    if (!REGEX_USUARIO.test(usuario)) {
      return 'El usuario solo puede tener letras, números y . _ -';
    }

    return '';
  }

  get errorPassword(): string {
    if (!this.password) {
      return 'Ingresa tu contraseña';
    }

    if (this.password.length < 6) {
      return 'La contraseña debe tener al menos 6 caracteres';
    }

    return '';
  }

  mostrarErrorUsuario(): boolean {
    return !!this.errorUsuario && (this.intentado || this.tocados.username);
  }

  mostrarErrorPassword(): boolean {
    return !!this.errorPassword && (this.intentado || this.tocados.password);
  }

  limpiarMensaje(): void {
    this.mensaje = '';
  }

  iniciarSesion(event: Event): void {

    event.preventDefault();

    this.mensaje = '';
    this.intentado = true;

    if (this.errorUsuario || this.errorPassword) {
      return;
    }

    this.cargando = true;

    this.authService.login(this.username.trim(), this.password).subscribe({

      next: (respuesta) => {
        this.cargando = false;

        if (respuesta.rol === 'ADMIN') {
          this.router.navigate(['/admin/dashboard']);
        } else {
          this.router.navigate(['/paciente/dashboard']);
        }
      },

      error: (error: HttpErrorResponse) => {

        this.cargando = false;

        if (error.status === 401 || error.status === 403) {
          this.mensaje = 'Usuario o contraseña incorrectos. Verifica tus datos.';
        } else if (error.status === 0 || error.status >= 500) {
          this.mensaje = 'No se pudo conectar con el servidor.';
        } else {
          this.mensaje = mensajeError(error, 'No se pudo iniciar sesión.');
        }

        this.cdr.detectChanges();
      }

    });

  }

}
