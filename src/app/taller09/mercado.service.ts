import { Injectable, computed, inject } from '@angular/core';
import { HttpClient, HttpErrorResponse, HttpParams, httpResource } from '@angular/common/http';
import { Observable, catchError, tap, throwError } from 'rxjs';
import {
  CambiosProducto,
  NuevoProducto,
  Orden,
  Producto,
  ProductoEliminado,
  RespuestaProductos,
} from './producto';

// T09 · URL base en una sola constante.
export const API_PRODUCTOS = 'https://dummyjson.com/products';
export const CATEGORIA = 'groceries';
const URL_CATEGORIA = `${API_PRODUCTOS}/category/${CATEGORIA}`;

// Traduce un HttpErrorResponse a un texto que el usuario pueda leer.
// status 0   → la petición no llegó al servidor (sin red, CORS, DNS).
// status 404 → la API explica qué no existe en error.message.
// status 5xx → falla del servidor, no del usuario.
export function mensajeDe(e: unknown): string {
  if (!(e instanceof HttpErrorResponse)) {
    return e instanceof Error ? e.message : 'Ocurrió un error inesperado.';
  }
  const detalle: string | undefined = e.error?.message;
  if (e.status === 0) {
    return 'Sin conexión: no se pudo contactar el servidor del mercado. Revise su red e intente de nuevo.';
  }
  if (e.status === 404) {
    return `No encontrado (404): ${detalle ?? 'el recurso no existe.'}`;
  }
  if (e.status >= 500) {
    return `El servidor falló (${e.status}). Intente de nuevo en unos minutos.`;
  }
  return `Error ${e.status}: ${detalle ?? e.statusText}`;
}

// Convierte el error HTTP en un Error con el mensaje legible (punto 5 del enunciado).
const tratarError = (e: HttpErrorResponse) => throwError(() => new Error(mensajeDe(e)));

// La única puerta a la API: ningún componente inyecta HttpClient.
@Injectable({ providedIn: 'root' })
export class MercadoService {
  private readonly http = inject(HttpClient);

  // LISTADO · httpResource: la petición sale sola y expone sus estados como signals.
  readonly listado = httpResource<RespuestaProductos>(() => ({
    url: URL_CATEGORIA,
    params: { limit: 0, select: 'title,price,stock' },
  }));

  readonly productos = computed<Producto[]>(() =>
    this.listado.hasValue() ? this.listado.value().products : [],
  );
  readonly errorListado = computed(() => {
    const e = this.listado.error();
    return e ? mensajeDe(e) : null;
  });

  recargar(): void {
    this.listado.reload();
  }

  // BÚSQUEDA · GET /products/search?q=...
  buscar(q: string): Observable<RespuestaProductos> {
    const params = new HttpParams().set('q', q.trim()).set('select', 'title,price,stock');
    return this.http
      .get<RespuestaProductos>(`${API_PRODUCTOS}/search`, { params })
      .pipe(catchError(tratarError));
  }

  // ORDEN · GET /products/category/groceries?sortBy=&order=&limit=
  ordenar(orden: Orden): Observable<RespuestaProductos> {
    const params = new HttpParams()
      .set('sortBy', orden.sortBy)
      .set('order', orden.order)
      .set('limit', orden.limit)
      .set('select', 'title,price,stock');
    return this.http.get<RespuestaProductos>(URL_CATEGORIA, { params }).pipe(catchError(tratarError));
  }

  // DETALLE · GET /products/:id con get tipado.
  porId(id: number): Observable<Producto> {
    return this.http.get<Producto>(`${API_PRODUCTOS}/${id}`).pipe(catchError(tratarError));
  }

  // ALTA · POST /products/add. El estado local se actualiza con lo que respondió el servidor.
  crear(p: Omit<NuevoProducto, 'category'>): Observable<Producto> {
    const cuerpo: NuevoProducto = { ...p, category: CATEGORIA };
    return this.http.post<Producto>(`${API_PRODUCTOS}/add`, cuerpo).pipe(
      tap((creado) =>
        this.actualizarLocal((lista) => [
          ...lista,
          { id: creado.id, title: creado.title, price: creado.price, stock: creado.stock },
        ]),
      ),
      catchError(tratarError),
    );
  }

  // CAMBIO · PATCH /products/:id con solo los campos que cambian.
  cambiar(id: number, cambios: CambiosProducto): Observable<Producto> {
    return this.http.patch<Producto>(`${API_PRODUCTOS}/${id}`, cambios).pipe(
      tap((r) =>
        this.actualizarLocal((lista) =>
          lista.map((p) =>
            p.id === r.id ? { id: r.id, title: r.title, price: r.price, stock: r.stock } : p,
          ),
        ),
      ),
      catchError(tratarError),
    );
  }

  // ELIMINACIÓN · DELETE /products/:id; solo se quita de la lista si isDeleted llega en true.
  eliminar(id: number): Observable<ProductoEliminado> {
    return this.http.delete<ProductoEliminado>(`${API_PRODUCTOS}/${id}`).pipe(
      tap((r) => {
        if (r.isDeleted) this.actualizarLocal((lista) => lista.filter((p) => p.id !== r.id));
      }),
      catchError(tratarError),
    );
  }

  // La API no guarda las escrituras: el cambio vive solo en el valor local del recurso.
  private actualizarLocal(fn: (lista: Producto[]) => Producto[]): void {
    if (!this.listado.hasValue()) return;
    this.listado.update((r) => {
      if (!r) return r;
      const products = fn(r.products);
      return { ...r, products, total: products.length };
    });
  }
}
