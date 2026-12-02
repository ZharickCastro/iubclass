import { Component, computed, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MercadoService } from './mercado.service';
import { MercadoBusqueda } from './mercado-busqueda';
import { Producto, debeReponer } from './producto';

type Aviso = { tipo: 'ok' | 'error'; texto: string };

// T09 · /mercado: listado (httpResource), contador "Reponer", alta, cambio y eliminación.
@Component({
  selector: 'app-mercado-lista',
  imports: [CurrencyPipe, RouterLink, ReactiveFormsModule, MercadoBusqueda],
  template: `
    <section class="mercado">
      <header class="cabecera">
        <h1>Mercado · groceries</h1>
        <span class="reponer" title="Productos con stock menor que 10">Reponer: {{ porReponer().length }}</span>
      </header>

      @if (aviso(); as a) {
        <p class="aviso" [class.aviso-error]="a.tipo === 'error'" role="status">{{ a.texto }}</p>
      }

      <!-- ALTA -->
      <form class="alta" [formGroup]="formAlta" (ngSubmit)="crear()">
        <input formControlName="title" placeholder="Nombre" />
        <input formControlName="price" type="number" step="0.01" min="0" placeholder="Precio" />
        <input formControlName="stock" type="number" step="1" min="0" placeholder="Stock" />
        <button type="submit" [disabled]="formAlta.invalid || ocupado()">Agregar</button>
      </form>

      <!-- LISTADO: cargando, error, vacío y con datos -->
      @if (mercado.listado.isLoading()) {
        <p class="estado">Cargando…</p>
      } @else if (mercado.errorListado(); as error) {
        <div class="estado estado-error">
          <p>{{ error }}</p>
          <button type="button" (click)="mercado.recargar()">Reintentar</button>
        </div>
      } @else {
        <p class="total">{{ productos().length }} productos</p>
        <table>
          <thead>
            <tr>
              <th>Id</th>
              <th>Producto</th>
              <th>Precio</th>
              <th>Stock</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            @for (p of productos(); track p.id) {
              <tr [class.bajo]="reponer(p)">
                <td>{{ p.id }}</td>
                <td>
                  <a [routerLink]="['/mercado', p.id]">{{ p.title }}</a>
                  @if (reponer(p)) { <span class="chip">Reponer</span> }
                </td>
                <td>{{ p.price | currency: 'USD' : 'symbol-narrow' : '1.2-2' }}</td>
                <td>
                  <input #nuevo class="stock" type="number" min="0" [value]="p.stock" [attr.aria-label]="'Stock de ' + p.title" />
                  <button type="button" [disabled]="ocupado()" (click)="cambiarStock(p, nuevo.valueAsNumber)">Guardar</button>
                </td>
                <td>
                  <button type="button" class="eliminar" [disabled]="ocupado()" (click)="eliminar(p)">Eliminar</button>
                </td>
              </tr>
            } @empty {
              <tr><td colspan="5" class="vacio">No hay productos en esta categoría.</td></tr>
            }
          </tbody>
        </table>
      }

      <app-mercado-busqueda />
    </section>
  `,
  styles: `
    .mercado { display: block; max-width: 52rem; margin: 0 auto; }
    .cabecera { display: flex; align-items: center; justify-content: space-between; margin-bottom: 1rem; }
    h1 { font-size: 1.5rem; font-weight: 800; color: #0f172a; }
    .reponer { background: #fef3c7; color: #92400e; border-radius: 999px; padding: .2rem .8rem; font-weight: 700; font-size: .85rem; }
    .aviso { background: #dcfce7; color: #166534; border-radius: .4rem; padding: .5rem .8rem; margin-bottom: .8rem; font-size: .9rem; }
    .aviso-error { background: #fee2e2; color: #991b1b; }
    .alta { display: flex; gap: .5rem; margin-bottom: 1rem; }
    input { border: 1px solid #cbd5e1; border-radius: .3rem; padding: .3rem .5rem; font-size: .9rem; }
    .alta input:first-child { flex: 1; }
    button { border: 1px solid #1e293b; background: #1e293b; color: #fff; border-radius: .3rem; padding: .3rem .8rem; font-size: .85rem; font-weight: 600; }
    button:disabled { opacity: .5; }
    .eliminar { background: #fff; color: #b91c1c; border-color: #fca5a5; }
    .estado { padding: 1.5rem; text-align: center; color: #475569; }
    .estado-error { background: #fee2e2; color: #991b1b; border-radius: .4rem; }
    .estado-error button { margin-top: .5rem; }
    .total { font-size: .85rem; color: #64748b; margin-bottom: .4rem; }
    table { width: 100%; border-collapse: collapse; }
    th { background: #0f172a; color: #fff; text-align: left; padding: .5rem .7rem; font-size: .75rem; text-transform: uppercase; }
    td { padding: .45rem .7rem; border-bottom: 1px solid #e2e8f0; }
    td a { color: #1d4ed8; font-weight: 600; }
    .bajo td { background: #fffbeb; }
    .chip { margin-left: .4rem; background: #fde68a; color: #92400e; border-radius: 999px; padding: 0 .5rem; font-size: .7rem; font-weight: 700; }
    .stock { width: 4.5rem; margin-right: .3rem; }
    .vacio { text-align: center; color: #64748b; padding: 1.5rem; }
  `,
})
export class MercadoLista {
  protected readonly mercado = inject(MercadoService);
  private readonly fb = inject(FormBuilder);

  protected readonly productos = this.mercado.productos;
  // C2: "Reponer" cuenta los productos con stock < 10 y se recalcula solo.
  protected readonly porReponer = computed(() => this.productos().filter(debeReponer));
  protected readonly reponer = debeReponer;

  protected readonly ocupado = signal(false);
  protected readonly aviso = signal<Aviso | null>(null);

  protected readonly formAlta = this.fb.nonNullable.group({
    title: ['', [Validators.required, Validators.minLength(2)]],
    price: [0, [Validators.required, Validators.min(0.01)]],
    stock: [0, [Validators.required, Validators.min(0)]],
  });

  protected crear(): void {
    if (this.formAlta.invalid) return;
    this.ocupado.set(true);
    this.mercado.crear(this.formAlta.getRawValue()).subscribe({
      next: (p) => {
        this.aviso.set({ tipo: 'ok', texto: `POST 201 · creado "${p.title}" con id ${p.id}.` });
        this.formAlta.reset();
        this.ocupado.set(false);
      },
      error: (e: Error) => this.fallo(e),
    });
  }

  protected cambiarStock(p: Producto, stock: number): void {
    if (!Number.isInteger(stock) || stock < 0) {
      this.aviso.set({ tipo: 'error', texto: 'El stock debe ser un entero mayor o igual a 0.' });
      return;
    }
    this.ocupado.set(true);
    this.mercado.cambiar(p.id, { stock }).subscribe({
      next: (r) => {
        this.aviso.set({ tipo: 'ok', texto: `PATCH 200 · ${r.title} ahora tiene stock ${r.stock}.` });
        this.ocupado.set(false);
      },
      error: (e: Error) => this.fallo(e),
    });
  }

  protected eliminar(p: Producto): void {
    this.ocupado.set(true);
    this.mercado.eliminar(p.id).subscribe({
      next: (r) => {
        this.aviso.set({ tipo: 'ok', texto: `DELETE 200 · ${r.title} eliminado (isDeleted: ${r.isDeleted}).` });
        this.ocupado.set(false);
      },
      error: (e: Error) => this.fallo(e),
    });
  }

  private fallo(e: Error): void {
    this.aviso.set({ tipo: 'error', texto: e.message });
    this.ocupado.set(false);
  }
}
