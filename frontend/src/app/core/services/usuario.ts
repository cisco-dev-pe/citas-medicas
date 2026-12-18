import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface NuevoUsuario {
  username: string;
  password: string;
  rol: 'USER' | 'ADMIN';
}

@Injectable({
  providedIn: 'root'
})
export class UsuarioService {

  private apiUrl = 'http://localhost:8081/api/auth/registro-usuario';

  constructor(private http: HttpClient) {}

  registrar(usuario: NuevoUsuario): Observable<{ mensaje: string }> {
    return this.http.post<{ mensaje: string }>(this.apiUrl, usuario);
  }
}
