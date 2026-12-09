import { HttpErrorResponse } from '@angular/common/http';

// T10 · Traduce un error HTTP a un texto legible. Si el servidor explica el
// error (400 "Invalid credentials", 401 "Token Expired!") se muestra tal cual.
export function mensajeHttp(e: unknown): string {
  if (!(e instanceof HttpErrorResponse)) {
    return e instanceof Error ? e.message : 'Ocurrió un error inesperado.';
  }
  if (e.status === 0) return 'Sin conexión: no se pudo contactar el servidor. Revise su red.';
  const detalle: string | undefined = e.error?.message;
  if (detalle) return detalle;
  if (e.status >= 500) return `El servidor falló (${e.status}). Intente de nuevo en unos minutos.`;
  return `Error ${e.status}: ${e.statusText}`;
}
