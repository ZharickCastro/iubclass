// T09 · Tipos de la API https://dummyjson.com para la categoría groceries.
// Ninguna petición del taller queda sin tipo: cada get/post/patch/delete usa
// una de estas interfaces.

export interface Producto {
  id: number;
  title: string;
  price: number;
  stock: number;
}

// Forma de las respuestas que traen varios productos (listado, búsqueda, orden).
export interface RespuestaProductos {
  products: Producto[];
  total: number;
  skip: number;
  limit: number;
}

// Cuerpo del POST /products/add.
export interface NuevoProducto {
  title: string;
  price: number;
  stock: number;
  category: string;
}

// Cuerpo del PATCH /products/:id (solo lo que cambia).
export type CambiosProducto = Partial<Pick<Producto, 'title' | 'price' | 'stock'>>;

// Respuesta del DELETE /products/:id.
export interface ProductoEliminado extends Producto {
  isDeleted: boolean;
  deletedOn: string;
}

// Opciones de orden que acepta la API.
export interface Orden {
  sortBy: 'title' | 'price' | 'stock';
  order: 'asc' | 'desc';
  limit: number;
}

// Condición del contador "Reponer": estricta, el stock 10 no entra (caso C2).
export const UMBRAL_REPONER = 10;
export const debeReponer = (p: Producto): boolean => p.stock < UMBRAL_REPONER;
