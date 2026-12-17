import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Medico } from '../../shared/models/medico';
import { Auth } from './auth';

@Injectable({
  providedIn: 'root'
})
export class MedicoService {

  private apiUrl = 'http://localhost:8081/api/medicos';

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

  listar(): Observable<Medico[]> {
    return this.http.get<Medico[]>(this.apiUrl, {
      headers: this.obtenerHeaders()
    });
  }

  buscarPorId(id: number): Observable<Medico> {
    return this.http.get<Medico>(`${this.apiUrl}/${id}`, {
      headers: this.obtenerHeaders()
    });
  }

registrar(medico: Medico): Observable<Medico> {

  const datos = {
    nombres: medico.nombres,
    apellidos: medico.apellidos,
    cmp: medico.cmp,
    telefono: medico.telefono,
    correo: medico.correo,
    especialidadId: medico.especialidadId
  };

  return this.http.post<Medico>(this.apiUrl, datos, {
    headers: this.obtenerHeaders()
  });
}

  actualizar(id: number, medico: Medico): Observable<Medico> {
    return this.http.put<Medico>(`${this.apiUrl}/${id}`, medico, {
      headers: this.obtenerHeaders()
    });
  }

  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`, {
      headers: this.obtenerHeaders()
    });
  }
  
}
