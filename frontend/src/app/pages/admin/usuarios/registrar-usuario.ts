import { Component, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

import { NuevoUsuario, UsuarioService } from '../../../core/services/usuario';
import { mensajeError } from '../../../shared/utils/errores';
import { REGEX_USUARIO } from '../../../shared/utils/validaciones';

@Component({
  selector: 'app-registrar-usuario',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './registrar-usuario.html',
  styleUrl: './registrar-usuario.css'
})
export class RegistrarUsuario {

  usuario: NuevoUsuario = { username: '', password: '', rol: 'USER' };

  mensaje: string = '';
  mensajeEsError: boolean = false;
  guardando: boolean = false;
  tocados = new Set<string>();

  constructor(
    private usuarioService: UsuarioService,
    private cdr: ChangeDetectorRef
  ) {}

  get errores(): Record<string, string> {
    const errores: Record<string, string> = {};
    const username = this.usuario.username.trim();

    if (!username) {
      errores['username'] = 'El usuario es obligatorio.';
    } else if (username.length < 4 || username.length > 50) {
      errores['username'] = 'El usuario debe tener entre 4 y 50 caracteres.';
    } else if (!REGEX_USUARIO.test(username)) {
      errores['username'] = 'El usuario solo admite letras, números y . _ @ -';
    }

    if (!this.usuario.password) {
      errores['password'] = 'La contraseña es obligatoria.';
    } else if (this.usuario.password.length < 6) {
      errores['password'] = 'La contraseña debe tener al menos 6 caracteres.';
    }

    return errores;
  }

  get formularioValido(): boolean {
    return Object.keys(this.errores).length === 0;
  }

  mostrarError(campo: string): boolean {
    return !!this.errores[campo] && this.tocados.has(campo);
  }

  tocar(campo: string): void {
    this.tocados.add(campo);
  }

  guardarUsuario(): void {

    if (!this.formularioValido || this.guardando) {
      return;
    }

    this.guardando = true;
    this.mensaje = '';

    this.usuarioService.registrar({
      ...this.usuario,
      username: this.usuario.username.trim()
    }).subscribe({

      next: (respuesta) => {
        this.guardando = false;
        this.mensaje = respuesta.mensaje;
        this.mensajeEsError = false;
        this.usuario = { username: '', password: '', rol: 'USER' };
        this.tocados.clear();
        this.cdr.detectChanges();
      },

      error: (error) => {
        this.guardando = false;
        this.mensaje = mensajeError(error, 'No se pudo crear el usuario.');
        this.mensajeEsError = true;
        this.cdr.detectChanges();
      }

    });

  }

}
