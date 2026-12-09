// T10 · Tipos de https://dummyjson.com/auth para el ingreso y el inventario protegido.

// Base de las rutas protegidas. Para usar el servidor de la clase (npm run api)
// basta con cambiar esta constante por '/api/auth'.
export const API_AUTH = 'https://dummyjson.com/auth';
export const URL_LOGIN = `${API_AUTH}/login`;

// Cuerpo del POST /auth/login.
export interface Credenciales {
  username: string;
  password: string;
  expiresInMins: number;
}

// Lo que la aplicación necesita saber del usuario.
export interface Usuario {
  id: number;
  username: string;
  firstName: string;
  lastName: string;
  image: string;
}

// Respuesta 200 del POST /auth/login.
export interface RespuestaLogin extends Usuario {
  email: string;
  accessToken: string;
  refreshToken: string;
}

// Lo que se guarda en la signal privada y en localStorage.
export interface Sesion {
  usuario: Usuario;
  accessToken: string;
}

// Producto del inventario (GET /auth/products/category/groceries?select=title,price,stock).
export interface Producto {
  id: number;
  title: string;
  price: number;
  stock: number;
}

export interface RespuestaInventario {
  products: Producto[];
  total: number;
  skip: number;
  limit: number;
}

// "Reponer": condición estricta, el stock 10 no entra (caso C5).
export const UMBRAL_REPONER = 10;
export const debeReponer = (p: Producto): boolean => p.stock < UMBRAL_REPONER;
