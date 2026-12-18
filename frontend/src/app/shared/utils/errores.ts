import { HttpErrorResponse } from '@angular/common/http';

export function mensajeError(error: unknown, porDefecto: string): string {
  if (!(error instanceof HttpErrorResponse)) {
    return porDefecto;
  }

  if (error.status === 0) {
    return 'No se pudo conectar con el servidor.';
  }

  let cuerpo: any = error.error;

  if (typeof cuerpo === 'string') {
    try {
      cuerpo = JSON.parse(cuerpo);
    } catch {
      cuerpo = cuerpo.trim().startsWith('<') ? null : { mensaje: cuerpo };
    }
  }

  const texto: string | undefined = cuerpo?.mensaje || cuerpo?.message;

  if (texto) {
    return texto;
  }

  if (error.status === 401) {
    return 'Tu sesión expiró. Inicia sesión nuevamente.';
  }

  if (error.status === 403) {
    return 'No tienes permisos para realizar esta acción.';
  }

  if (error.status >= 500) {
    return 'Error interno del servidor.';
  }

  return porDefecto;
}
