import { RenderMode, ServerRoute } from '@angular/ssr';

export const serverRoutes: ServerRoute[] = [
  // T09 · /mercado depende de la API en vivo y de :id: se renderiza en el navegador.
  { path: 'mercado', renderMode: RenderMode.Client },
  { path: 'mercado/**', renderMode: RenderMode.Client },
  {
    path: '**',
    renderMode: RenderMode.Prerender
  }
];
