import { Routes } from '@angular/router';
import { Taller10 } from './taller10';
import { sesionGuard } from './sesion.guard';

// T10 · 6. Rutas de /taller10, cargadas con loadChildren desde app.routes.ts.
// El inventario además se carga con loadComponent y queda detrás del guard.
export default [
  {
    path: '',
    component: Taller10,
    children: [
      { path: '', redirectTo: 'inventario', pathMatch: 'full' },
      {
        path: 'ingreso',
        title: 'Taller 10 · Ingreso',
        loadComponent: () => import('./ingreso').then((m) => m.Ingreso),
      },
      {
        path: 'inventario',
        title: 'Taller 10 · Inventario',
        canActivate: [sesionGuard],
        loadComponent: () => import('./inventario').then((m) => m.Inventario),
      },
    ],
  },
] satisfies Routes;
