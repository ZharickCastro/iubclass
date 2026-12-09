import { Component, inject } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { InventarioService } from './inventario.service';
import { debeReponer } from './sesion';

// T10 · /taller10/inventario (R5): estados del httpResource, total y "Reponer".
@Component({
  selector: 'app-inventario',
  imports: [CurrencyPipe],
  providers: [InventarioService],
  template: `
    <div class="barra">
      <p class="total">{{ inv.total() }} productos</p>
      <span class="reponer" title="Productos con stock menor que 10">Reponer: {{ inv.porReponer().length }}</span>
      <button type="button" (click)="inv.recargar()" [disabled]="inv.listado.isLoading()">Recargar</button>
    </div>

    @if (inv.porReponer().length > 0) {
      <p class="lista-reponer">
        @for (p of inv.porReponer(); track p.id) {
          <span class="chip">{{ p.title }} ({{ p.stock }})</span>
        }
      </p>
    }

    @if (inv.listado.isLoading()) {
      <p class="estado">Cargando inventario…</p>
    } @else if (inv.error(); as error) {
      <div class="estado estado-error">
        <p>{{ error }}</p>
        <button type="button" (click)="inv.recargar()">Reintentar</button>
      </div>
    } @else {
      <table>
        <thead>
          <tr><th>Id</th><th>Producto</th><th>Precio</th><th>Stock</th></tr>
        </thead>
        <tbody>
          @for (p of inv.productos(); track p.id) {
            <tr [class.bajo]="reponer(p)">
              <td>{{ p.id }}</td>
              <td>{{ p.title }} @if (reponer(p)) { <span class="chip">Reponer</span> }</td>
              <td>{{ p.price | currency: 'USD' : 'symbol-narrow' : '1.2-2' }}</td>
              <td>{{ p.stock }}</td>
            </tr>
          } @empty {
            <tr><td colspan="4" class="vacio">No hay productos en esta categoría.</td></tr>
          }
        </tbody>
      </table>
    }
  `,
  styles: `
    .barra { display: flex; align-items: center; gap: .8rem; margin-bottom: .6rem; }
    .total { font-size: .9rem; color: #475569; font-weight: 600; flex: 1; }
    .reponer { background: #fef3c7; color: #92400e; border-radius: 999px; padding: .2rem .8rem; font-weight: 700; font-size: .85rem; }
    button { border: 1px solid #1e293b; background: #1e293b; color: #fff; border-radius: .3rem; padding: .3rem .8rem; font-size: .85rem; font-weight: 600; }
    button:disabled { opacity: .5; }
    .lista-reponer { display: flex; flex-wrap: wrap; gap: .3rem; margin-bottom: .8rem; }
    .chip { background: #fde68a; color: #92400e; border-radius: 999px; padding: 0 .5rem; font-size: .7rem; font-weight: 700; }
    .estado { padding: 1.5rem; text-align: center; color: #475569; }
    .estado-error { background: #fee2e2; color: #991b1b; border-radius: .4rem; }
    .estado-error button { margin-top: .5rem; }
    table { width: 100%; border-collapse: collapse; }
    th { background: #0f172a; color: #fff; text-align: left; padding: .5rem .7rem; font-size: .75rem; text-transform: uppercase; }
    td { padding: .45rem .7rem; border-bottom: 1px solid #e2e8f0; }
    .bajo td { background: #fffbeb; }
    .vacio { text-align: center; color: #64748b; padding: 1.5rem; }
  `,
})
export class Inventario {
  protected readonly inv = inject(InventarioService);
  protected readonly reponer = debeReponer;
}
