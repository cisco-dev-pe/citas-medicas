import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Paciente } from '../../shared/models/paciente';
import { Auth } from './auth';

@Injectable({
  providedIn: 'root'
})
export class PacienteService {

  private apiUrl = 'http://localhost:8081/api/pacientes';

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

  crearCuenta(datos: { username: string; password: string; pacienteId: number }): Observable<string> {
    return this.http.post('http://localhost:8081/api/auth/registro-paciente', datos, {
      headers: this.obtenerHeaders(),
      responseType: 'text'
    });
  }

  listar(): Observable<Paciente[]> {
    return this.http.get<Paciente[]>(this.apiUrl, {
      headers: this.obtenerHeaders()
    });
  }

  buscarPorId(id: number): Observable<Paciente> {
    return this.http.get<Paciente>(`${this.apiUrl}/${id}`, {
      headers: this.obtenerHeaders()
    });
  }

  registrar(paciente: Paciente): Observable<Paciente> {
    return this.http.post<Paciente>(this.apiUrl, paciente, {
      headers: this.obtenerHeaders()
    });
  }

  actualizar(id: number, paciente: Paciente): Observable<Paciente> {
    return this.http.put<Paciente>(`${this.apiUrl}/${id}`, paciente, {
      headers: this.obtenerHeaders()
    });
  }

  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`, {
      headers: this.obtenerHeaders()
    });
  }

}