import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { API_AUTH, URL_LOGIN } from './sesion';
import { SesionService } from './sesion.service';

// Protegida = una ruta /auth/ de nuestra API, menos el propio ingreso (C7).
// Cualquier otra URL (otra API, un CDN, un tercero) sale sin el token.
export const esProtegida = (url: string): boolean =>
  url.startsWith(`${API_AUTH}/`) && !url.startsWith(URL_LOGIN);

// T10 · 3. Interceptor del token (R3): el único lugar que escribe Authorization.
export const tokenInterceptor: HttpInterceptorFn = (req, next) => {
  const token = inject(SesionService).token();
  if (!token || !esProtegida(req.url)) return next(req);
  return next(req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }));
};

// T10 · 7. Un 401 en una ruta protegida cierra la sesión y lleva al ingreso
// con el mensaje del servidor (R6, C9). El error se vuelve a lanzar para que
// quien hizo la petición también lo vea; la pantalla nunca queda en blanco.
export const sesionExpiradaInterceptor: HttpInterceptorFn = (req, next) => {
  const sesion = inject(SesionService);
  const router = inject(Router);
  return next(req).pipe(
    catchError((e: unknown) => {
      if (e instanceof HttpErrorResponse && e.status === 401 && esProtegida(req.url)) {
        sesion.cerrar(e.error?.message ?? 'La sesión expiró. Ingrese de nuevo.');
        const volver = router.url.startsWith('/taller10/inventario') ? router.url : '/taller10/inventario';
        router.navigate(['/taller10/ingreso'], { queryParams: { volver } });
      }
      return throwError(() => e);
    }),
  );
};
