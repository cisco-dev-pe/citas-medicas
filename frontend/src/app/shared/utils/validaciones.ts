export const REGEX_LETRAS = /^[\p{L}\p{M} ]+$/u;
export const REGEX_DIRECCION = /^[\p{L}\p{M}0-9 .,#°º/-]+$/u;
export const REGEX_CORREO = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;
export const REGEX_USUARIO = /^[A-Za-z0-9._@-]+$/;
export const REGEX_TELEFONO = /^[0-9]{9}$/;

export function limpiarLetras(valor: string): string {
  return valor.replace(/[^\p{L}\p{M} ]/gu, '').replace(/^ +/, '').replace(/ {2,}/g, ' ');
}

export function limpiarDigitos(valor: string, maximo = Infinity): string {
  return valor.replace(/\D/g, '').slice(0, maximo);
}

export function hoyISO(): string {
  const ahora = new Date();
  const mes = String(ahora.getMonth() + 1).padStart(2, '0');
  const dia = String(ahora.getDate()).padStart(2, '0');
  return `${ahora.getFullYear()}-${mes}-${dia}`;
}

export function fechaEnRango(valor: string, minimo: string, maximo: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(valor) || valor < minimo || valor > maximo) {
    return false;
  }

  const [anio, mes, dia] = valor.split('-').map(Number);
  const fecha = new Date(anio, mes - 1, dia);

  return fecha.getFullYear() === anio && fecha.getMonth() === mes - 1 && fecha.getDate() === dia;
}

export function calcularEdad(fechaNacimiento: string): number {
  const [anio, mes, dia] = fechaNacimiento.split('-').map(Number);
  const hoy = new Date();

  let edad = hoy.getFullYear() - anio;

  if (hoy.getMonth() + 1 < mes || (hoy.getMonth() + 1 === mes && hoy.getDate() < dia)) {
    edad--;
  }

  return Math.max(edad, 0);
}
