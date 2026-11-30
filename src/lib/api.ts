import { API_URL } from '@/config';
import { useAuth } from '@/stores/auth';
import type {
  Categoria,
  EstadoPedido,
  Lista,
  Pedido,
  PedidoInput,
  Producto,
  ProductoInput,
  Sesion,
  Uno,
  Usuario,
} from '@/lib/types';

/**
 * Error de la API con el código HTTP y, si es un 400 de validación,
 * los errores por campo: { nombre: ["El campo nombre es obligatorio."] }
 */
export class ApiError extends Error {
  status: number;
  errors: Record<string, string[]>;

  constructor(message: string, status: number, errors: Record<string, string[]> = {}) {
    super(message);
    this.status = status;
    this.errors = errors;
  }

  // Primer mensaje de validación, o el mensaje general
  get detalle(): string {
    const campos = Object.keys(this.errors);
    if (campos.length > 0) {
      return this.errors[campos[0]][0];
    }
    return this.message;
  }
}

type Metodo = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

async function request<T>(metodo: Metodo, ruta: string, body?: unknown): Promise<T> {
  const token = useAuth.getState().token;

  const headers: Record<string, string> = { Accept: 'application/json' };
  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }
  if (token) {
    headers['Authorization'] = 'Bearer ' + token;
  }

  let respuesta: Response;
  try {
    respuesta = await fetch(API_URL + ruta, {
      method: metodo,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError('No se pudo conectar con el servidor. Revisa tu conexión.', 0);
  }

  let datos: any = null;
  try {
    datos = await respuesta.json();
  } catch {
    datos = null;
  }

  if (!respuesta.ok) {
    // Token vencido o inválido: se cierra la sesión local
    if (respuesta.status === 401 && token) {
      useAuth.getState().cerrarSesion();
    }

    let mensaje = 'Error ' + respuesta.status;
    if (datos && datos.message) {
      mensaje = datos.message;
    }
    if (respuesta.status === 429) {
      mensaje = 'Demasiados intentos. Espera un minuto e inténtalo de nuevo.';
    }

    let errores: Record<string, string[]> = {};
    if (datos && datos.errors) {
      errores = datos.errors;
    }

    throw new ApiError(mensaje, respuesta.status, errores);
  }

  return datos as T;
}

export const api = {
  // ---------- Auth ----------
  login: (email: string, password: string) => request<Sesion>('POST', '/auth/login', { email, password }),

  registrar: (datos: {
    name: string;
    email: string;
    password: string;
    password_confirmation: string;
    telefono: string;
    direccion?: string;
  }) => request<Sesion>('POST', '/auth/register', datos),

  yo: () => request<{ status: string; user: Usuario }>('GET', '/auth/me'),

  logout: () => request<{ status: string }>('POST', '/auth/logout'),

  // ---------- Catálogo ----------
  categorias: () => request<Lista<Categoria>>('GET', '/categorias'),
  productos: () => request<Lista<Producto>>('GET', '/productos'),
  producto: (id: number) => request<Uno<Producto>>('GET', '/productos/' + id),
  crearProducto: (datos: ProductoInput) => request<Uno<Producto>>('POST', '/productos', datos),
  actualizarProducto: (id: number, datos: Partial<ProductoInput>) =>
    request<Uno<Producto>>('PUT', '/productos/' + id, datos),
  eliminarProducto: (id: number) => request<{ status: string; id: number }>('DELETE', '/productos/' + id),

  // ---------- Pedidos ----------
  pedidos: (estado?: EstadoPedido) => {
    let ruta = '/pedidos';
    if (estado) {
      ruta += '?estado=' + estado;
    }
    return request<Lista<Pedido>>('GET', ruta);
  },
  pedido: (id: number) => request<Uno<Pedido>>('GET', '/pedidos/' + id),
  crearPedido: (datos: PedidoInput) => request<Uno<Pedido>>('POST', '/pedidos', datos),
  cambiarEstado: (id: number, estado: EstadoPedido) =>
    request<Uno<Pedido>>('PATCH', '/pedidos/' + id + '/estado', { estado }),
};
