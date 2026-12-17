import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { PacienteService } from '../../../core/services/paciente';
import { Paciente } from '../../../shared/models/paciente';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-lista-pacientes',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './lista-pacientes.html',
  styleUrl: './lista-pacientes.css'
})
export class ListaPacientes implements OnInit {

  pacientes: Paciente[] = [];

  mensaje: string = '';
  cargando: boolean = true;

  mostrarFormulario: boolean = false;
  modoEdicion: boolean = false;
  pacienteIdEditar: number | null = null;

  nuevoPaciente: Paciente = {
    nombres: '',
    apellidos: '',
    edad: 0,
    fechaNacimiento: '',
    numero: '',
    direccion: ''
  };

  mostrarCuenta = false;
  mensajeCuenta = '';
  cuenta = { username: '', password: '', pacienteId: null as number | null };

  constructor(
    private pacienteService: PacienteService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.listarPacientes();
  }

  listarPacientes(): void {

    this.cargando = true;

    this.pacienteService.listar().subscribe({

      next: (respuesta) => {
        this.pacientes = respuesta;
        this.cargando = false;
        this.cdr.detectChanges();
      },

      error: (error) => {
        console.error('Error al obtener pacientes:', error);
        this.mensaje = 'No se pudieron cargar los pacientes.';
        this.cargando = false;
      }

    });

  }

  abrirCuenta(paciente: Paciente): void {
    this.cuenta = { username: '', password: '', pacienteId: paciente.id! };
    this.mensajeCuenta = '';
    this.mostrarCuenta = true;
  }

  crearCuenta(): void {
    const { username, password, pacienteId } = this.cuenta;

    if (username.trim().length < 4 || password.length < 6 || pacienteId === null) {
      this.mensajeCuenta = 'Usuario: mínimo 4 caracteres. Contraseña: mínimo 6. Elige un paciente.';
      return;
    }

    this.pacienteService.crearCuenta({ username: username.trim(), password, pacienteId }).subscribe({
      next: (respuesta) => {
        this.mensajeCuenta = respuesta;
        this.cuenta = { username: '', password: '', pacienteId: null };
        this.cdr.detectChanges();
      },
      error: (error) => {
        this.mensajeCuenta = error.status === 409
          ? 'El usuario ya existe.'
          : 'No se pudo crear la cuenta. Revisa si el paciente ya tiene una.';
        this.cdr.detectChanges();
      }
    });
  }

  registrarPaciente(): void {

  if (!this.nuevoPaciente.nombres.trim() ||
      !this.nuevoPaciente.apellidos.trim()) {
    this.mensaje = 'Los nombres y apellidos son obligatorios.';
    return;
  }

  if (this.nuevoPaciente.edad < 0) {
    this.mensaje = 'La edad no puede ser negativa.';
    return;
  }

  if (!this.nuevoPaciente.fechaNacimiento) {
    this.mensaje = 'Debes ingresar la fecha de nacimiento.';
    return;
  }

  this.pacienteService.registrar(this.nuevoPaciente).subscribe({

    next: () => {

      this.mensaje = 'Paciente registrado correctamente.';

      this.listarPacientes();
      this.cancelarFormulario();

    },

    error: (error) => {

      console.error('Error al registrar paciente:', error);

      this.mensaje = error.error?.message || 'No se pudo registrar el paciente.';

    }

  });

}

cancelarFormulario(): void {

  this.mostrarFormulario = false;

  this.nuevoPaciente = {
    nombres: '',
    apellidos: '',
    edad: 0,
    fechaNacimiento: '',
    numero: '',
    direccion: ''
  };

}

editarPaciente(paciente: Paciente): void {

  this.modoEdicion = true;
  this.mostrarFormulario = true;
  this.pacienteIdEditar = paciente.id!;

  this.nuevoPaciente = {
    nombres: paciente.nombres,
    apellidos: paciente.apellidos,
    edad: paciente.edad,
    fechaNacimiento: paciente.fechaNacimiento,
    numero: paciente.numero,
    direccion: paciente.direccion
  };

}

actualizarPaciente(): void {

  if (this.pacienteIdEditar === null) return;

  this.pacienteService.actualizar(
    this.pacienteIdEditar,
    this.nuevoPaciente
  ).subscribe({

    next: () => {
      this.mensaje = 'Paciente actualizado correctamente.';
      this.listarPacientes();
      this.cancelarFormulario();
    },

    error: (error) => {
      console.error(error);
      this.mensaje = 'No se pudo actualizar el paciente.';
    }

  });

}

desactivarPaciente(paciente: Paciente): void {
  const confirmar = confirm(
    `¿Estás seguro de desactivar a ${paciente.nombres} ${paciente.apellidos}?`
  );

  if (!confirmar || !paciente.id) {
    return;
  }

  this.pacienteService.eliminar(paciente.id).subscribe({
    next: () => {
      this.mensaje = 'Paciente desactivado correctamente.';
      this.listarPacientes();
    },
    error: (e) => {
      console.error('Error al desactivar paciente:', e);
      this.mensaje = 'No se pudo desactivar el paciente.';
    }
  });
}

}