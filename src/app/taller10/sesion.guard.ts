import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { SesionService } from './sesion.service';

// T10 · 5. Guard funcional (R4): con sesión deja pasar; sin sesión devuelve un
// UrlTree al ingreso con ?volver= para regresar después (C1, C8).
// Como decide antes de activar la ruta, el inventario ni se crea ni pide nada.
export const sesionGuard: CanActivateFn = (_route, state) => {
  const sesion = inject(SesionService);
  if (sesion.estaAutenticado()) return true;
  return inject(Router).createUrlTree(['/taller10/ingreso'], {
    queryParams: { volver: state.url },
  });
};
