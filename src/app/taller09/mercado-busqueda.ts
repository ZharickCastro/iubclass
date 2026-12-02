import { Component, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Observable } from 'rxjs';
import { MercadoService } from './mercado.service';
import { Orden, RespuestaProductos } from './producto';

// T09 · Búsqueda (q) y orden (sortBy, order, limit) con get + subscribe.
@Component({
  selector: 'app-mercado-busqueda',
  imports: [CurrencyPipe, FormsModule, RouterLink],
  template: `
    <section class="panel">
      <h2>Búsqueda y orden</h2>

      <form class="fila" (ngSubmit)="buscar()">
        <input name="q" [(ngModel)]="q" placeholder="Buscar, p. ej. pepper" />
        <button type="submit" [disabled]="!q.trim() || cargando()">Buscar</button>
      </form>

      <form class="fila" (ngSubmit)="ordenar()">
        <select name="sortBy" [(ngModel)]="orden.sortBy">
          <option value="price">Precio</option>
          <option value="title">Nombre</option>
          <option value="stock">Stock</option>
        </select>
        <select name="order" [(ngModel)]="orden.order">
          <option value="desc">Descendente</option>
          <option value="asc">Ascendente</option>
        </select>
        <input name="limit" type="number" min="1" [(ngModel)]="orden.limit" class="corto" />
        <button type="submit" [disabled]="cargando()">Ordenar</button>
      </form>

      @if (cargando()) {
        <p class="estado">Cargando…</p>
      } @else if (error(); as e) {
        <p class="estado estado-error">{{ e }}</p>
      } @else if (resultado(); as r) {
        <p class="titulo">{{ consulta() }} · total {{ r.total }}</p>
        <ul>
          @for (p of r.products; track p.id) {
            <li>
              <a [routerLink]="['/mercado', p.id]">{{ p.title }}</a>
              — {{ p.price | currency: 'USD' : 'symbol-narrow' : '1.2-2' }} · stock {{ p.stock }}
            </li>
          } @empty {
            <li class="vacio">Sin resultados para esta búsqueda.</li>
          }
        </ul>
      }
    </section>
  `,
  styles: `
    .panel { margin-top: 2rem; border-top: 2px solid #e2e8f0; padding-top: 1rem; }
    h2 { font-size: 1.15rem; font-weight: 800; color: #0f172a; margin-bottom: .6rem; }
    .fila { display: flex; gap: .5rem; margin-bottom: .5rem; }
    input, select { border: 1px solid #cbd5e1; border-radius: .3rem; padding: .3rem .5rem; font-size: .9rem; }
    .fila input:first-child { flex: 1; }
    .corto { width: 5rem; }
    button { border: 1px solid #1e293b; background: #1e293b; color: #fff; border-radius: .3rem; padding: .3rem .8rem; font-size: .85rem; font-weight: 600; }
    button:disabled { opacity: .5; }
    .estado { padding: .8rem; color: #475569; }
    .estado-error { background: #fee2e2; color: #991b1b; border-radius: .4rem; }
    .titulo { font-size: .85rem; color: #64748b; margin: .6rem 0 .3rem; }
    ul { list-style: disc; padding-left: 1.4rem; }
    li a { color: #1d4ed8; font-weight: 600; }
    .vacio { list-style: none; margin-left: -1.4rem; color: #64748b; }
  `,
})
export class MercadoBusqueda {
  private readonly mercado = inject(MercadoService);

  protected q = '';
  protected orden: Orden = { sortBy: 'price', order: 'desc', limit: 3 };

  protected readonly cargando = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly resultado = signal<RespuestaProductos | null>(null);
  protected readonly consulta = signal('');

  protected buscar(): void {
    const q = this.q.trim();
    if (!q) return;
    this.ejecutar(`Búsqueda "${q}"`, this.mercado.buscar(q));
  }

  protected ordenar(): void {
    const o = { ...this.orden, limit: Math.max(1, Math.floor(this.orden.limit || 1)) };
    this.ejecutar(`Orden ${o.sortBy} ${o.order}, ${o.limit}`, this.mercado.ordenar(o));
  }

  // Lectura con get + subscribe: el estado de carga y el error se escriben a mano.
  private ejecutar(etiqueta: string, peticion: Observable<RespuestaProductos>): void {
    this.cargando.set(true);
    this.error.set(null);
    this.consulta.set(etiqueta);
    peticion.subscribe({
      next: (r) => {
        this.resultado.set(r);
        this.cargando.set(false);
      },
      error: (e: Error) => {
        this.resultado.set(null);
        this.error.set(e.message);
        this.cargando.set(false);
      },
    });
  }
}
