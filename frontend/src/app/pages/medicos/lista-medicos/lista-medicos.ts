import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

import { MedicoService } from '../../../core/services/medico';
import { EspecialidadService, Especialidad } from '../../../core/services/especialidad';
import { Medico } from '../../../shared/models/medico';
import { SoloLetras, SoloNumeros } from '../../../shared/directives/filtro-entrada';
import { mensajeError } from '../../../shared/utils/errores';
import { REGEX_CORREO, REGEX_LETRAS, REGEX_TELEFONO } from '../../../shared/utils/validaciones';

@Component({
  selector: 'app-lista-medicos',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, SoloLetras, SoloNumeros],
  templateUrl: './lista-medicos.html',
  styleUrl: './lista-medicos.css'
})
export class ListaMedicos implements OnInit {

  medicos: Medico[] = [];
  especialidades: Especialidad[] = [];

  mensaje: string = '';
  mensajeEsError: boolean = false;
  cargando: boolean = true;

  mostrarFormulario: boolean = false;
  modoEdicion: boolean = false;
  medicoIdEditar: number | null = null;
  guardando: boolean = false;
  tocados = new Set<string>();

  nuevoMedico: Medico = this.medicoVacio();

  constructor(
    private medicoService: MedicoService,
    private especialidadService: EspecialidadService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.listarMedicos();
    this.listarEspecialidades();
  }

  private medicoVacio(): Medico {
    return {
      nombres: '',
      apellidos: '',
      cmp: '',
      telefono: '',
      correo: '',
      activo: true,
      especialidadId: 0,
      especialidad: ''
    };
  }

  private notificar(texto: string, esError: boolean): void {
    this.mensaje = texto;
    this.mensajeEsError = esError;
    this.cdr.detectChanges();
  }

  get errores(): Record<string, string> {
    const m = this.nuevoMedico;
    const errores: Record<string, string> = {};

    const nombres = m.nombres.trim();
    if (!nombres) {
      errores['nombres'] = 'Los nombres son obligatorios.';
    } else if (!REGEX_LETRAS.test(nombres)) {
      errores['nombres'] = 'Solo se permiten letras y espacios.';
    }

    const apellidos = m.apellidos.trim();
    if (!apellidos) {
      errores['apellidos'] = 'Los apellidos son obligatorios.';
    } else if (!REGEX_LETRAS.test(apellidos)) {
      errores['apellidos'] = 'Solo se permiten letras y espacios.';
    }

    if (!m.cmp) {
      errores['cmp'] = 'El CMP es obligatorio.';
    } else if (!/^[0-9]{4,6}$/.test(m.cmp)) {
      errores['cmp'] = 'El CMP debe tener entre 4 y 6 dígitos.';
    }

    if (!m.telefono) {
      errores['telefono'] = 'El teléfono es obligatorio.';
    } else if (!REGEX_TELEFONO.test(m.telefono)) {
      errores['telefono'] = 'El teléfono debe tener exactamente 9 dígitos.';
    }

    const correo = m.correo.trim();
    if (!correo) {
      errores['correo'] = 'El correo es obligatorio.';
    } else if (!REGEX_CORREO.test(correo)) {
      errores['correo'] = 'Ingresa un correo electrónico válido, ej: doctor@correo.com';
    }

    if (!m.especialidadId) {
      errores['especialidadId'] = 'Debes seleccionar una especialidad.';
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

  listarMedicos(): void {

    this.cargando = true;

    this.medicoService.listar().subscribe({

      next: (respuesta) => {
        this.medicos = respuesta;
        this.cargando = false;
        this.cdr.detectChanges();
      },

      error: (error) => {
        this.cargando = false;
        this.notificar(mensajeError(error, 'No se pudieron cargar los médicos.'), true);
      }

    });

  }

  listarEspecialidades(): void {

    this.especialidadService.listar().subscribe({

      next: (respuesta) => {
        this.especialidades = respuesta;
        this.cdr.detectChanges();
      },

      error: (error) => {
        this.notificar(mensajeError(error, 'No se pudieron cargar las especialidades.'), true);
      }

    });

  }

  abrirFormulario(): void {
    this.reiniciarFormulario();
    this.mostrarFormulario = true;
    this.mensaje = '';
  }

  guardarMedico(): void {

    if (!this.formularioValido || this.guardando) {
      return;
    }

    const datos: Medico = {
      ...this.nuevoMedico,
      nombres: this.nuevoMedico.nombres.trim(),
      apellidos: this.nuevoMedico.apellidos.trim(),
      correo: this.nuevoMedico.correo.trim()
    };

    const peticion = this.modoEdicion && this.medicoIdEditar !== null
      ? this.medicoService.actualizar(this.medicoIdEditar, datos)
      : this.medicoService.registrar(datos);

    const textoExito = this.modoEdicion
      ? 'Médico actualizado correctamente.'
      : 'Médico registrado correctamente.';

    this.guardando = true;

    peticion.subscribe({

      next: () => {
        this.guardando = false;
        this.cancelarFormulario();
        this.listarMedicos();
        this.notificar(textoExito, false);
      },

      error: (error) => {
        this.guardando = false;
        this.notificar(mensajeError(error, 'No se pudo guardar el médico.'), true);
      }

    });

  }

  private reiniciarFormulario(): void {
    this.modoEdicion = false;
    this.medicoIdEditar = null;
    this.tocados.clear();
    this.nuevoMedico = this.medicoVacio();
  }

  cancelarFormulario(): void {
    this.mostrarFormulario = false;
    this.reiniciarFormulario();
  }

  editarMedico(medico: Medico): void {

    this.reiniciarFormulario();

    this.modoEdicion = true;
    this.mostrarFormulario = true;
    this.medicoIdEditar = medico.id!;
    this.mensaje = '';

    this.nuevoMedico = {
      nombres: medico.nombres,
      apellidos: medico.apellidos,
      cmp: medico.cmp,
      telefono: medico.telefono ?? '',
      correo: medico.correo,
      activo: medico.activo,
      especialidadId: medico.especialidadId ?? 0,
      especialidad: medico.especialidad
    };

  }

  desactivarMedico(medico: Medico): void {

    if (!medico.id) {
      return;
    }

    const confirmar = confirm(
      `¿Estás seguro de que deseas desactivar a ${medico.nombres} ${medico.apellidos}?`
    );

    if (!confirmar) {
      return;
    }

    this.medicoService.eliminar(medico.id).subscribe({

      next: () => {
        this.listarMedicos();
        this.notificar('Médico desactivado correctamente.', false);
      },

      error: (error) => {
        this.notificar(mensajeError(error, 'No se pudo desactivar el médico.'), true);
      }

    });

  }

  activarMedico(medico: Medico): void {

    if (!medico.id) {
      return;
    }

    this.medicoService.activar(medico.id).subscribe({

      next: () => {
        this.listarMedicos();
        this.notificar('Médico activado correctamente.', false);
      },

      error: (error) => {
        this.notificar(mensajeError(error, 'No se pudo activar el médico.'), true);
      }

    });

  }

}
