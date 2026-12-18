import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

import { CitaService } from '../../../core/services/cita';
import { MedicoService } from '../../../core/services/medico';
import { PacienteService } from '../../../core/services/paciente';

import { Cita, CitaRequest } from '../../../shared/models/cita';
import { Medico } from '../../../shared/models/medico';
import { Paciente } from '../../../shared/models/paciente';
import { mensajeError } from '../../../shared/utils/errores';
import { fechaEnRango, hoyISO } from '../../../shared/utils/validaciones';

@Component({
  selector: 'app-lista-citas',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './lista-citas.html',
  styleUrl: './lista-citas.css'
})
export class ListaCitas implements OnInit {

  readonly hoy = hoyISO();
  readonly fechaMaxima = '2030-12-31';

  citas: Cita[] = [];
  medicos: Medico[] = [];
  pacientes: Paciente[] = [];

  mensaje: string = '';
  mensajeEsError: boolean = false;
  cargando: boolean = true;

  mostrarFormulario: boolean = false;
  modoEdicion: boolean = false;
  citaIdEditar: number | null = null;
  guardando: boolean = false;
  tocados = new Set<string>();

  nuevaCita: CitaRequest = this.citaVacia();

  constructor(
    private citaService: CitaService,
    private medicoService: MedicoService,
    private pacienteService: PacienteService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.listarCitas();
    this.listarMedicos();
    this.listarPacientes();
  }

  private citaVacia(): CitaRequest {
    return {
      pacienteId: 0,
      medicoId: 0,
      fecha: '',
      hora: '',
      motivo: ''
    };
  }

  private notificar(texto: string, esError: boolean): void {
    this.mensaje = texto;
    this.mensajeEsError = esError;
    this.cdr.detectChanges();
  }

  get errores(): Record<string, string> {
    const c = this.nuevaCita;
    const errores: Record<string, string> = {};

    if (!c.pacienteId) {
      errores['pacienteId'] = 'Selecciona un paciente.';
    }

    if (!c.medicoId) {
      errores['medicoId'] = 'Selecciona un médico.';
    }

    if (!c.fecha) {
      errores['fecha'] = 'La fecha es obligatoria.';
    } else if (!fechaEnRango(c.fecha, this.hoy, this.fechaMaxima)) {
      errores['fecha'] = 'Ingresa una fecha válida desde hoy hasta el 31/12/2030.';
    }

    if (!c.hora) {
      errores['hora'] = 'La hora es obligatoria.';
    }

    if (!c.motivo.trim()) {
      errores['motivo'] = 'El motivo es obligatorio.';
    } else if (c.motivo.trim().length > 300) {
      errores['motivo'] = 'El motivo no puede superar los 300 caracteres.';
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

  listarCitas(): void {

    this.cargando = true;

    this.citaService.listar().subscribe({

      next: (respuesta) => {
        this.citas = respuesta;
        this.cargando = false;
        this.cdr.detectChanges();
      },

      error: (error) => {
        this.cargando = false;
        this.notificar(mensajeError(error, 'No se pudieron cargar las citas.'), true);
      }

    });

  }

  listarMedicos(): void {

    this.medicoService.listar().subscribe({

      next: (respuesta) => {
        this.medicos = respuesta.filter(m => m.activo);
        this.cdr.detectChanges();
      },

      error: (error) => {
        this.notificar(mensajeError(error, 'No se pudieron cargar los médicos.'), true);
      }

    });

  }

  listarPacientes(): void {

    this.pacienteService.listar().subscribe({

      next: (respuesta) => {
        this.pacientes = respuesta;
        this.cdr.detectChanges();
      },

      error: (error) => {
        this.notificar(mensajeError(error, 'No se pudieron cargar los pacientes.'), true);
      }

    });

  }

  abrirFormulario(): void {
    this.reiniciarFormulario();
    this.mostrarFormulario = true;
    this.mensaje = '';
    this.listarPacientes();
    this.listarMedicos();
  }

  guardarCita(): void {

    if (!this.formularioValido || this.guardando) {
      return;
    }

    const datos: CitaRequest = {
      ...this.nuevaCita,
      motivo: this.nuevaCita.motivo.trim()
    };

    const peticion = this.modoEdicion && this.citaIdEditar !== null
      ? this.citaService.actualizar(this.citaIdEditar, datos)
      : this.citaService.registrar(datos);

    const textoExito = this.modoEdicion
      ? 'Cita actualizada correctamente.'
      : 'Cita registrada correctamente.';

    this.guardando = true;

    peticion.subscribe({

      next: () => {
        this.guardando = false;
        this.cancelarFormulario();
        this.listarCitas();
        this.notificar(textoExito, false);
      },

      error: (error) => {
        this.guardando = false;
        this.notificar(mensajeError(error, 'No se pudo guardar la cita.'), true);
      }

    });

  }

  editarCita(cita: Cita): void {

    this.reiniciarFormulario();

    this.modoEdicion = true;
    this.mostrarFormulario = true;
    this.citaIdEditar = cita.id!;
    this.mensaje = '';

    this.nuevaCita = {
      pacienteId: cita.pacienteId,
      medicoId: cita.medicoId,
      fecha: cita.fecha,
      hora: cita.hora.substring(0, 5),
      motivo: cita.motivo ?? ''
    };

    this.listarPacientes();
    this.listarMedicos();

  }

  private reiniciarFormulario(): void {
    this.modoEdicion = false;
    this.citaIdEditar = null;
    this.tocados.clear();
    this.nuevaCita = this.citaVacia();
  }

  cancelarFormulario(): void {
    this.mostrarFormulario = false;
    this.reiniciarFormulario();
  }

  cancelarCita(cita: Cita): void {

    if (!cita.id) {
      return;
    }

    const confirmar = confirm(
      `¿Estás seguro de que deseas cancelar la cita de ${cita.nombrePaciente || 'este paciente'}?`
    );

    if (!confirmar) {
      return;
    }

    this.citaService.cancelar(cita.id).subscribe({

      next: () => {
        this.listarCitas();
        this.notificar('Cita cancelada correctamente.', false);
      },

      error: (error) => {
        this.notificar(mensajeError(error, 'No se pudo cancelar la cita.'), true);
      }

    });

  }

}
