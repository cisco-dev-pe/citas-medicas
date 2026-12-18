import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

import { Especialidad, EspecialidadService } from '../../../core/services/especialidad';

@Component({
  selector: 'app-lista-especialidades',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './lista-especialidades.html',
  styleUrl: './lista-especialidades.css'
})
export class ListaEspecialidades implements OnInit {

  especialidades: Especialidad[] = [];
  mensaje: string = '';
  cargando: boolean = true;

  constructor(
    private especialidadService: EspecialidadService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.especialidadService.listar().subscribe({
      next: (respuesta) => {
        this.especialidades = respuesta;
        this.cargando = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error al obtener especialidades:', error);
        this.mensaje = 'No se pudieron cargar las especialidades.';
        this.cargando = false;
        this.cdr.detectChanges();
      }
    });
  }
}
