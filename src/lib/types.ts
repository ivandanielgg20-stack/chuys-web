// Tipos que reflejan exactamente los JSON de la API (Resources de Laravel)

export type Rol = 'admin' | 'cocina' | 'cliente';

export type PresentacionId = 'sola' | 'con_papas' | 'combo';
export type ExtraId = 'tocino' | 'queso' | 'jalapenos';

export type TipoPedido = 'para_llevar' | 'domicilio' | 'comedor';
export type MetodoPago = 'tarjeta' | 'efectivo' | 'transferencia';
export type EstadoPedido = 'recibido' | 'en_preparacion' | 'listo' | 'entregado' | 'cancelado';

export interface Categoria {
  id: number;
  nombre: string;
  orden: number;
  total_productos: number;
}

export interface Producto {
  id: number;
  categoria_id: number;
  categoria: string | null;
  nombre: string;
  descripcion: string | null;
  precio: number;
  tiempo_preparacion_min: number;
  disponible: boolean;
  es_mas_pedido: boolean;
  imagen_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface ProductoInput {
  categoria_id: number;
  nombre: string;
  descripcion?: string | null;
  precio: number;
  tiempo_preparacion_min?: number;
  disponible?: boolean;
  es_mas_pedido?: boolean;
  imagen_url?: string | null;
}

export interface PerfilCliente {
  id: number;
  telefono: string;
  direccion: string | null;
  puntos: number;
}

export interface Usuario {
  id: number;
  name: string;
  email: string;
  rol: Rol;
  cliente: PerfilCliente | null;
}

export interface PedidoDetalle {
  id: number;
  producto_id: number | null;
  nombre_producto: string;
  cantidad: number;
  presentacion: PresentacionId;
  extras: ExtraId[] | null;
  precio_unitario: number;
  importe: number;
  notas: string | null;
}

export interface Pedido {
  id: number;
  folio: number;
  estado: EstadoPedido;
  tipo: TipoPedido;
  canal: string;
  metodo_pago: MetodoPago;
  codigo_recoger: string;
  direccion_entrega: string | null;
  mesa: string | null;
  notas: string | null;
  subtotal: number;
  iva: number;
  total: number;
  total_articulos: number;
  tiempo_estimado_min: number;
  cliente: { id: number; nombre: string | null; telefono: string } | null;
  detalles: PedidoDetalle[];
  created_at: string;
  updated_at: string;
}

export interface PedidoInput {
  tipo: TipoPedido;
  metodo_pago: MetodoPago;
  direccion_entrega?: string | null;
  notas?: string | null;
  items: {
    producto_id: number;
    cantidad: number;
    presentacion: PresentacionId;
    extras: ExtraId[];
    notas?: string | null;
  }[];
}

// Formatos de respuesta
export interface Lista<T> {
  status: 'success';
  total: number;
  data: T[];
}

export interface Uno<T> {
  status: 'success';
  message?: string;
  data: T;
}

export interface Sesion {
  status: 'success';
  token: string;
  user: Usuario;
}
