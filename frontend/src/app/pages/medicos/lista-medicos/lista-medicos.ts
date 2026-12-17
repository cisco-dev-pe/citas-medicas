import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MedicoService } from '../../../core/services/medico';
import { Medico } from '../../../shared/models/medico';
import { EspecialidadService, Especialidad } from '../../../core/services/especialidad';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';



@Component({
  selector: 'app-lista-medicos',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './lista-medicos.html',
  styleUrl: './lista-medicos.css'
})
export class ListaMedicos implements OnInit {

  medicos: Medico[] = [];
  mensaje: string = '';
  especialidades: Especialidad[] = [];


  mostrarFormulario: boolean = false;

  modoEdicion: boolean = false;
  medicoIdEditar: number | null = null;

  nuevoMedico: Medico = {
  nombres: '',
  apellidos: '',
  cmp: '',
  telefono: '',
  correo: '',
  activo: true,
  especialidadId: 0,
  especialidad: ''
};
  

  constructor(
  private medicoService: MedicoService,
  private especialidadService: EspecialidadService,
  private cdr: ChangeDetectorRef
) {}

  ngOnInit(): void {
  this.listarMedicos();
  this.listarEspecialidades();
}

cargando: boolean = true;

listarMedicos(): void {
  

  this.cargando = true;

  this.medicoService.listar().subscribe({

    next: (respuesta) => {
      this.medicos = respuesta;
      this.cargando = false;
      this.cdr.detectChanges();
    },

    error: (error) => {
      console.error('Error al obtener médicos:', error);
      this.mensaje = 'No se pudieron cargar los médicos.';
      this.cargando = false;
    }

  });

}

  listarEspecialidades(): void {
  this.especialidadService.listar().subscribe({
    next: (respuesta) => {
      this.especialidades = respuesta;
    },
    error: (error) => {
      console.error('Error al obtener especialidades:', error);
      this.mensaje = 'No se pudieron cargar las especialidades.';
    }
  });
}

registrarMedico(): void {

if (!this.nuevoMedico.especialidadId || this.nuevoMedico.especialidadId === 0) {
  this.mensaje = 'Debes seleccionar una especialidad.';
  return;
}

  this.medicoService.registrar(this.nuevoMedico).subscribe({

    next: (respuesta) => {

      this.mensaje = 'Médico registrado correctamente.';

      this.listarMedicos();

      this.nuevoMedico = {
        nombres: '',
        apellidos: '',
        cmp: '',
        telefono: '',
        correo: '',
        activo: true,
        especialidadId: 0,
        especialidad: ''
      };

      this.mostrarFormulario = false;

    },

    error: (error) => {

      console.error('Error al registrar médico:', error);

      this.mensaje = 'No se pudo registrar el médico.';

    }

  });

}

abrirFormulario(): void {
  this.mostrarFormulario = true;
}

editarMedico(medico: Medico): void {

  this.modoEdicion = true;
  this.mostrarFormulario = true;
  this.medicoIdEditar = medico.id!;

  this.nuevoMedico = {
    nombres: medico.nombres,
    apellidos: medico.apellidos,
    cmp: medico.cmp,
    telefono: medico.telefono,
    correo: medico.correo,
    activo: medico.activo,
    especialidadId: medico.especialidadId,
    especialidad: medico.especialidad
  };

}

actualizarMedico(): void {

  if (this.medicoIdEditar === null) {
    return;
  }

  this.medicoService.actualizar(
    this.medicoIdEditar,
    this.nuevoMedico
  ).subscribe({

    next: () => {

      this.mensaje = 'Médico actualizado correctamente.';

      this.listarMedicos();

      this.cancelarFormulario();

    },

    error: (error) => {

      console.error('Error al actualizar médico:', error);

      this.mensaje = 'No se pudo actualizar el médico.';

    }

  });

}

cancelarFormulario(): void {

  this.mostrarFormulario = false;
  this.modoEdicion = false;
  this.medicoIdEditar = null;

  this.nuevoMedico = {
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
      this.mensaje = 'Médico desactivado correctamente.';
      this.listarMedicos();
    },

    error: (error) => {
      console.error('Error al desactivar médico:', error);
      this.mensaje = 'No se pudo desactivar el médico.';
    }

  });

}
}
