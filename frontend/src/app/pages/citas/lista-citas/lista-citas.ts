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

@Component({
  selector: 'app-lista-citas',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './lista-citas.html',
  styleUrl: './lista-citas.css'
})
export class ListaCitas implements OnInit {

  citas: Cita[] = [];
  medicos: Medico[] = [];
  pacientes: Paciente[] = [];

  mensaje: string = '';
  cargando: boolean = true;
  mostrarFormulario: boolean = false;
  modoEdicion: boolean = false;
  citaIdEditar: number | null = null;

  nuevaCita: CitaRequest = {
    pacienteId: 0,
    medicoId: 0,
    fecha: '',
    hora: '',
    motivo: ''
  };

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

  listarCitas(): void {
    this.cargando = true;
    this.citaService.listar().subscribe({
      next: (respuesta) => {
        this.citas = respuesta;
        this.cargando = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error al obtener citas:', error);
        this.mensaje = 'No se pudieron cargar las citas.';
        this.cargando = false;
      }
    });
  }

  listarMedicos(): void {
    this.medicoService.listar().subscribe({
      next: (respuesta) => this.medicos = respuesta,
      error: (error) => console.error('Error al obtener médicos:', error)
    });
  }

  listarPacientes(): void {
    this.pacienteService.listar().subscribe({
      next: (respuesta) => this.pacientes = respuesta,
      error: (error) => console.error('Error al obtener pacientes:', error)
    });
  }

  abrirFormulario(): void {
    this.mostrarFormulario = true;
    this.mensaje = '';
  }

  registrarCita(): void {
    if (!this.nuevaCita.pacienteId || !this.nuevaCita.medicoId || !this.nuevaCita.fecha || !this.nuevaCita.hora || !this.nuevaCita.motivo.trim()) {
      this.mensaje = 'Todos los campos son obligatorios.';
      return;
    }

    this.citaService.registrar(this.nuevaCita).subscribe({
      next: () => {
        this.mensaje = 'Cita registrada correctamente.';
        this.listarCitas();
        this.cancelarFormulario();
      },
      error: (error) => {
        console.error('Error al registrar cita:', error);
        this.mensaje = 'No se pudo registrar la cita.';
      }
    });
  }

  editarCita(cita: Cita): void {
    this.modoEdicion = true;
    this.mostrarFormulario = true;
    this.citaIdEditar = cita.id!;

    this.nuevaCita = {
      pacienteId: cita.pacienteId,
      medicoId: cita.medicoId,
      fecha: cita.fecha,
      hora: cita.hora,
      motivo: cita.motivo
    };
  }

  actualizarCita(): void {
    if (this.citaIdEditar === null) {
      return;
    }

    this.citaService.actualizar(this.citaIdEditar, this.nuevaCita).subscribe({
      next: () => {
        this.mensaje = 'Cita actualizada correctamente.';
        this.listarCitas();
        this.cancelarFormulario();
      },
      error: (error) => {
        console.error('Error al actualizar cita:', error);
        this.mensaje = 'No se pudo actualizar la cita.';
      }
    });
  }

  cancelarFormulario(): void {
    this.mostrarFormulario = false;
    this.modoEdicion = false;
    this.citaIdEditar = null;

    this.nuevaCita = {
      pacienteId: 0,
      medicoId: 0,
      fecha: '',
      hora: '',
      motivo: ''
    };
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
        this.mensaje = 'Cita cancelada correctamente.';
        this.listarCitas();
      },
      error: (error) => {
        console.error('Error al cancelar cita:', error);
        this.mensaje = 'No se pudo cancelar la cita.';
      }
    });
  }
}