export type EstadoCita = 'PENDIENTE' | 'CONFIRMADA' | 'ATENDIDA' | 'CANCELADA';

export interface Cita {
  id?: number;
  pacienteId: number;
  nombrePaciente?: string;
  medicoId: number;
  nombreMedico?: string;
  fecha: string;   
  hora: string;   
  motivo: string;
  estado?: EstadoCita;
}

export interface CitaRequest {
  pacienteId: number;
  medicoId: number;
  fecha: string;
  hora: string;
  motivo: string;
}