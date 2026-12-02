import { Component, DestroyRef, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MercadoService } from './mercado.service';
import { Producto, debeReponer } from './producto';

// T09 · /mercado/:id — detalle con get tipado; el 404 se ve como mensaje dentro del detalle.
@Component({
  selector: 'app-mercado-detalle',
  imports: [CurrencyPipe, RouterLink],
  template: `
    <section class="detalle">
      <a routerLink="/mercado" class="volver">← Volver al mercado</a>

      @if (cargando()) {
        <p class="estado">Cargando…</p>
      } @else if (error(); as e) {
        <div class="estado estado-error">
          <h1>Producto {{ id() }}</h1>
          <p>{{ e }}</p>
        </div>
      } @else if (producto(); as p) {
        <article class="tarjeta">
          <p class="id">Producto #{{ p.id }}</p>
          <h1>{{ p.title }}</h1>
          <p class="precio">{{ p.price | currency: 'USD' : 'symbol-narrow' : '1.2-2' }}</p>
          <p>Stock: <strong>{{ p.stock }}</strong>
            @if (reponer(p)) { <span class="chip">Reponer</span> }
          </p>
        </article>
      }
    </section>
  `,
  styles: `
    .detalle { display: block; max-width: 32rem; margin: 0 auto; }
    .volver { display: inline-block; margin-bottom: 1rem; color: #1d4ed8; font-weight: 600; font-size: .9rem; }
    .estado { padding: 1.5rem; text-align: center; color: #475569; }
    .estado-error { background: #fee2e2; color: #991b1b; border-radius: .5rem; }
    .estado-error h1 { font-size: 1.1rem; font-weight: 800; margin-bottom: .3rem; }
    .tarjeta { background: #fff; border: 1px solid #e2e8f0; border-radius: .6rem; padding: 1.2rem 1.4rem; }
    .id { font-size: .75rem; color: #64748b; text-transform: uppercase; letter-spacing: .05em; }
    .tarjeta h1 { font-size: 1.5rem; font-weight: 800; color: #0f172a; }
    .precio { font-size: 1.25rem; font-weight: 700; color: #15803d; margin: .3rem 0; }
    .chip { margin-left: .4rem; background: #fde68a; color: #92400e; border-radius: 999px; padding: 0 .5rem; font-size: .75rem; font-weight: 700; }
  `,
})
export class MercadoDetalle {
  private readonly mercado = inject(MercadoService);
  private readonly ruta = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly id = signal<string>('');
  protected readonly producto = signal<Producto | null>(null);
  protected readonly cargando = signal(true);
  protected readonly error = signal<string | null>(null);
  protected readonly reponer = debeReponer;

  constructor() {
    this.ruta.paramMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      const crudo = params.get('id') ?? '';
      this.id.set(crudo);
      this.cargar(crudo);
    });
  }

  private cargar(crudo: string): void {
    const id = Number(crudo);
    this.producto.set(null);
    this.error.set(null);
    if (!Number.isInteger(id) || id <= 0) {
      this.error.set(`"${crudo}" no es un id de producto válido.`);
      this.cargando.set(false);
      return;
    }
    this.cargando.set(true);
    this.mercado
      .porId(id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (p) => {
          this.producto.set(p);
          this.cargando.set(false);
        },
        error: (e: Error) => {
          this.error.set(e.message);
          this.cargando.set(false);
        },
      });
  }
}
