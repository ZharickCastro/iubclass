import { Injectable, computed, inject } from '@angular/core';
import { httpResource } from '@angular/common/http';
import { API_AUTH, Producto, RespuestaInventario, debeReponer } from './sesion';
import { SesionService } from './sesion.service';
import { mensajeHttp } from './mensaje-http';

// T10 · Inventario protegido con httpResource (R5).
// Se provee en el componente Inventario: nace al entrar a la ruta y muere al salir.
// Ningún código aquí escribe Authorization: eso lo hace el interceptor.
@Injectable()
export class InventarioService {
  private readonly sesion = inject(SesionService);

  // Sin token no hay petición (undefined deja el recurso en reposo).
  readonly listado = httpResource<RespuestaInventario>(() =>
    this.sesion.token()
      ? {
          url: `${API_AUTH}/products/category/groceries`,
          params: { limit: 0, select: 'title,price,stock' },
        }
      : undefined,
  );

  readonly productos = computed<Producto[]>(() =>
    this.listado.hasValue() ? this.listado.value().products : [],
  );
  readonly total = computed(() => this.productos().length);
  readonly porReponer = computed(() => this.productos().filter(debeReponer));
  readonly error = computed(() => {
    const e = this.listado.error();
    return e ? mensajeHttp(e) : null;
  });

  recargar(): void {
    this.listado.reload();
  }
}
