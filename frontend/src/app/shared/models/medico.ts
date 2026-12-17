export interface Especialidad {
  id: number;
  nombre: string;
  descripcion?: string;
}

export interface Medico {
  id?: number;
  nombres: string;
  apellidos: string;
  cmp: string;
  telefono: string;
  correo: string;
  activo: boolean;
  especialidadId?: number;
  especialidad: string;
}