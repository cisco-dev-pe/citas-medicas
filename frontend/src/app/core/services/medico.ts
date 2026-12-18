import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Medico } from '../../shared/models/medico';

@Injectable({
  providedIn: 'root'
})
export class MedicoService {

  private apiUrl = 'http://localhost:8081/api/medicos';

  constructor(private http: HttpClient) {}

  private construirDatos(medico: Medico) {
    return {
      nombres: medico.nombres,
      apellidos: medico.apellidos,
      cmp: medico.cmp,
      telefono: medico.telefono,
      correo: medico.correo,
      activo: medico.activo,
      especialidadId: medico.especialidadId
    };
  }

  listar(): Observable<Medico[]> {
    return this.http.get<Medico[]>(this.apiUrl);
  }

  buscarPorId(id: number): Observable<Medico> {
    return this.http.get<Medico>(`${this.apiUrl}/${id}`);
  }

  registrar(medico: Medico): Observable<Medico> {
    return this.http.post<Medico>(this.apiUrl, this.construirDatos(medico));
  }

  actualizar(id: number, medico: Medico): Observable<Medico> {
    return this.http.put<Medico>(`${this.apiUrl}/${id}`, this.construirDatos(medico));
  }

  activar(id: number): Observable<Medico> {
    return this.http.patch<Medico>(`${this.apiUrl}/${id}/activar`, {});
  }

  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

}
