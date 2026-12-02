import { Routes } from '@angular/router';
import { MercadoLista } from './mercado-lista';
import { MercadoDetalle } from './mercado-detalle';

// T09 · Rutas hijas de /mercado, cargadas con loadChildren desde app.routes.ts.
export default [
  { path: '', component: MercadoLista, title: 'Mercado' },
  { path: ':id', component: MercadoDetalle, title: 'Mercado · detalle' },
] satisfies Routes;
