import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

import { PacienteService } from '../../../core/services/paciente';
import { Paciente } from '../../../shared/models/paciente';
import { SoloLetras, SoloNumeros } from '../../../shared/directives/filtro-entrada';
import { mensajeError } from '../../../shared/utils/errores';
import {
  REGEX_DIRECCION,
  REGEX_LETRAS,
  REGEX_TELEFONO,
  REGEX_USUARIO,
  calcularEdad,
  fechaEnRango,
  hoyISO
} from '../../../shared/utils/validaciones';

@Component({
  selector: 'app-lista-pacientes',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, SoloLetras, SoloNumeros],
  templateUrl: './lista-pacientes.html',
  styleUrl: './lista-pacientes.css'
})
export class ListaPacientes implements OnInit {

  readonly fechaMinima = '1900-01-01';
  readonly hoy = hoyISO();

  pacientes: Paciente[] = [];

  mensaje: string = '';
  mensajeEsError: boolean = false;
  cargando: boolean = true;

  mostrarFormulario: boolean = false;
  modoEdicion: boolean = false;
  pacienteIdEditar: number | null = null;
  guardando: boolean = false;
  tocados = new Set<string>();

  nuevoPaciente: Paciente = this.pacienteVacio();

  mostrarCuenta = false;
  mensajeCuenta = '';
  mensajeCuentaEsError = false;
  cuentaTocados = new Set<string>();
  cuenta = { username: '', password: '', pacienteId: null as number | null };

  constructor(
    private pacienteService: PacienteService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.listarPacientes();
  }

  private pacienteVacio(): Paciente {
    return {
      nombres: '',
      apellidos: '',
      edad: 0,
      fechaNacimiento: '',
      numero: '',
      direccion: ''
    };
  }

  private notificar(texto: string, esError: boolean): void {
    this.mensaje = texto;
    this.mensajeEsError = esError;
    this.cdr.detectChanges();
  }

  get errores(): Record<string, string> {
    const p = this.nuevoPaciente;
    const errores: Record<string, string> = {};

    const nombres = p.nombres.trim();
    if (!nombres) {
      errores['nombres'] = 'Los nombres son obligatorios.';
    } else if (!REGEX_LETRAS.test(nombres)) {
      errores['nombres'] = 'Solo se permiten letras y espacios.';
    }

    const apellidos = p.apellidos.trim();
    if (!apellidos) {
      errores['apellidos'] = 'Los apellidos son obligatorios.';
    } else if (!REGEX_LETRAS.test(apellidos)) {
      errores['apellidos'] = 'Solo se permiten letras y espacios.';
    }

    if (!p.fechaNacimiento) {
      errores['fechaNacimiento'] = 'La fecha de nacimiento es obligatoria.';
    } else if (!fechaEnRango(p.fechaNacimiento, this.fechaMinima, this.hoy)) {
      errores['fechaNacimiento'] = 'Ingresa una fecha válida entre 01/01/1900 y hoy.';
    }

    if (!p.numero) {
      errores['numero'] = 'El teléfono es obligatorio.';
    } else if (!REGEX_TELEFONO.test(p.numero)) {
      errores['numero'] = 'El teléfono debe tener exactamente 9 dígitos.';
    }

    const direccion = p.direccion.trim();
    if (!direccion) {
      errores['direccion'] = 'La dirección es obligatoria.';
    } else if (!REGEX_DIRECCION.test(direccion)) {
      errores['direccion'] = 'Solo se permiten letras, números y . , # - /';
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

  cambiarFecha(fecha: string): void {
    this.nuevoPaciente.fechaNacimiento = fecha;
    this.nuevoPaciente.edad = fechaEnRango(fecha, this.fechaMinima, this.hoy)
      ? calcularEdad(fecha)
      : 0;
    this.tocar('fechaNacimiento');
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
        this.cargando = false;
        this.notificar(mensajeError(error, 'No se pudieron cargar los pacientes.'), true);
      }

    });

  }

  abrirFormulario(): void {
    this.reiniciarFormulario();
    this.mostrarFormulario = true;
    this.mensaje = '';
  }

  guardarPaciente(): void {

    if (!this.formularioValido || this.guardando) {
      return;
    }

    const datos: Paciente = {
      ...this.nuevoPaciente,
      nombres: this.nuevoPaciente.nombres.trim(),
      apellidos: this.nuevoPaciente.apellidos.trim(),
      direccion: this.nuevoPaciente.direccion.trim()
    };

    const peticion = this.modoEdicion && this.pacienteIdEditar !== null
      ? this.pacienteService.actualizar(this.pacienteIdEditar, datos)
      : this.pacienteService.registrar(datos);

    const textoExito = this.modoEdicion
      ? 'Paciente actualizado correctamente.'
      : 'Paciente registrado correctamente.';

    this.guardando = true;

    peticion.subscribe({

      next: () => {
        this.guardando = false;
        this.cancelarFormulario();
        this.listarPacientes();
        this.notificar(textoExito, false);
      },

      error: (error) => {
        this.guardando = false;
        this.notificar(mensajeError(error, 'No se pudo guardar el paciente.'), true);
      }

    });

  }

  private reiniciarFormulario(): void {
    this.modoEdicion = false;
    this.pacienteIdEditar = null;
    this.tocados.clear();
    this.nuevoPaciente = this.pacienteVacio();
  }

  cancelarFormulario(): void {
    this.mostrarFormulario = false;
    this.reiniciarFormulario();
  }

  editarPaciente(paciente: Paciente): void {

    this.reiniciarFormulario();

    this.modoEdicion = true;
    this.mostrarFormulario = true;
    this.pacienteIdEditar = paciente.id!;
    this.mensaje = '';

    this.nuevoPaciente = {
      nombres: paciente.nombres,
      apellidos: paciente.apellidos,
      edad: paciente.edad,
      fechaNacimiento: paciente.fechaNacimiento,
      numero: paciente.numero ?? '',
      direccion: paciente.direccion ?? ''
    };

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
        this.listarPacientes();
        this.notificar('Paciente desactivado correctamente.', false);
      },

      error: (error) => {
        this.notificar(mensajeError(error, 'No se pudo desactivar el paciente.'), true);
      }

    });

  }

  get erroresCuenta(): Record<string, string> {
    const errores: Record<string, string> = {};
    const usuario = this.cuenta.username.trim();

    if (this.cuenta.pacienteId === null) {
      errores['pacienteId'] = 'Selecciona un paciente.';
    }

    if (!usuario) {
      errores['username'] = 'El usuario es obligatorio.';
    } else if (usuario.length < 4 || usuario.length > 50) {
      errores['username'] = 'El usuario debe tener entre 4 y 50 caracteres.';
    } else if (!REGEX_USUARIO.test(usuario)) {
      errores['username'] = 'El usuario solo admite letras, números y . _ @ -';
    }

    if (!this.cuenta.password) {
      errores['password'] = 'La contraseña es obligatoria.';
    } else if (this.cuenta.password.length < 6) {
      errores['password'] = 'La contraseña debe tener al menos 6 caracteres.';
    }

    return errores;
  }

  get cuentaValida(): boolean {
    return Object.keys(this.erroresCuenta).length === 0;
  }

  mostrarErrorCuenta(campo: string): boolean {
    return !!this.erroresCuenta[campo] && this.cuentaTocados.has(campo);
  }

  tocarCuenta(campo: string): void {
    this.cuentaTocados.add(campo);
  }

  abrirCuenta(paciente: Paciente): void {
    this.cuenta = { username: '', password: '', pacienteId: paciente.id! };
    this.cuentaTocados.clear();
    this.mensajeCuenta = '';
    this.mostrarCuenta = true;
  }

  crearCuenta(): void {

    if (!this.cuentaValida || this.cuenta.pacienteId === null) {
      return;
    }

    const datos = {
      username: this.cuenta.username.trim(),
      password: this.cuenta.password,
      pacienteId: this.cuenta.pacienteId
    };

    this.pacienteService.crearCuenta(datos).subscribe({

      next: (respuesta) => {
        this.mensajeCuenta = respuesta;
        this.mensajeCuentaEsError = false;
        this.cuenta = { username: '', password: '', pacienteId: null };
        this.cuentaTocados.clear();
        this.cdr.detectChanges();
      },

      error: (error) => {
        this.mensajeCuenta = mensajeError(error, 'No se pudo crear la cuenta.');
        this.mensajeCuentaEsError = true;
        this.cdr.detectChanges();
      }

    });

  }

}
