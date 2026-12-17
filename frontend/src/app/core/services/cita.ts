import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Cita, CitaRequest } from '../../shared/models/cita';
import { Auth } from './auth';

@Injectable({
  providedIn: 'root'
})
export class CitaService {

  private apiUrl = 'http://localhost:8081/api/citas';

  constructor(
    private http: HttpClient,
    private authService: Auth
  ) {}

  private obtenerHeaders(): HttpHeaders {
    const token = this.authService.obtenerToken();

    return new HttpHeaders({
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json'
    });
  }

  listar(): Observable<Cita[]> {
    return this.http.get<Cita[]>(this.apiUrl, {
      headers: this.obtenerHeaders()
    });
  }

  buscarPorId(id: number): Observable<Cita> {
    return this.http.get<Cita>(`${this.apiUrl}/${id}`, {
      headers: this.obtenerHeaders()
    });
  }

  listarPorPaciente(pacienteId: number): Observable<Cita[]> {
    return this.http.get<Cita[]>(`${this.apiUrl}/paciente/${pacienteId}`, {
      headers: this.obtenerHeaders()
    });
  }

  listarPorMedico(medicoId: number): Observable<Cita[]> {
    return this.http.get<Cita[]>(`${this.apiUrl}/medico/${medicoId}`, {
      headers: this.obtenerHeaders()
    });
  }

  registrar(cita: CitaRequest): Observable<Cita> {
    return this.http.post<Cita>(this.apiUrl, cita, {
      headers: this.obtenerHeaders()
    });
  }

  actualizar(id: number, cita: CitaRequest): Observable<Cita> {
    return this.http.put<Cita>(`${this.apiUrl}/${id}`, cita, {
      headers: this.obtenerHeaders()
    });
  }

  cancelar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`, {
      headers: this.obtenerHeaders()
    });
  }
}