import { Component, inject } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';
import { SesionService } from './sesion.service';

// T10 · Cáscara de /taller10: la cabecera de la sección muestra el usuario
// con sesión y el botón "Salir" (R5, C4, C8, C10).
@Component({
  selector: 'app-taller10',
  imports: [RouterOutlet],
  template: `
    <section class="t10">
      <header class="cabecera">
        <div>
          <p class="sub">Taller 10 · acceso restringido</p>
          <h1>Inventario groceries</h1>
        </div>
        @if (sesion.usuario(); as u) {
          <div class="usuario">
            <img [src]="u.image" alt="" width="32" height="32" />
            <span>{{ sesion.nombre() }}</span>
            <button type="button" (click)="salir()">Salir</button>
          </div>
        } @else {
          <span class="anonimo">Sin sesión</span>
        }
      </header>
      <router-outlet />
    </section>
  `,
  styles: `
    .t10 { display: block; max-width: 52rem; margin: 0 auto; }
    .cabecera { display: flex; align-items: center; justify-content: space-between; margin-bottom: 1.2rem; padding-bottom: .8rem; border-bottom: 1px solid #e2e8f0; }
    .sub { font-size: .7rem; font-weight: 700; text-transform: uppercase; letter-spacing: .15em; color: #b45309; }
    h1 { font-size: 1.5rem; font-weight: 800; color: #0f172a; }
    .usuario { display: flex; align-items: center; gap: .6rem; font-weight: 700; color: #0f172a; }
    .usuario img { border-radius: 999px; background: #e2e8f0; }
    .anonimo { color: #64748b; font-size: .9rem; }
    button { border: 1px solid #b91c1c; background: #fff; color: #b91c1c; border-radius: .3rem; padding: .3rem .8rem; font-size: .85rem; font-weight: 600; }
  `,
})
export class Taller10 {
  protected readonly sesion = inject(SesionService);
  private readonly router = inject(Router);

  protected salir(): void {
    this.sesion.cerrar();
    this.router.navigate(['/taller10/ingreso']);
  }
}
