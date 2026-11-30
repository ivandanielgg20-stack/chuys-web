// ============================================================
//  Configuración general del negocio y de la API
// ============================================================

export const API_URL: string = import.meta.env.VITE_API_URL ?? 'http://40.233.8.184/api/v1';

export const NEGOCIO = {
  nombre: 'Los Chuys Burgers',
  sucursal: 'Sucursal Los Viñedos',
  direccion: 'Col. Los Viñedos, Torreón, Coah.',
  horaApertura: 13, // 1:00 pm
  horaCierre: 23, // 11:00 pm
  // Llena estos datos con los reales; si están vacíos los botones se desactivan
  telefono: '',
  whatsapp: '',
  instagram: 'los.chuys.burgers',
  busquedaMaps: 'Los Chuys Burgers Los Viñedos Torreón',
} as const;

// Deben coincidir con las constantes de PedidoService en Laravel.
// Aquí solo se usan para MOSTRAR precios; el total real lo calcula el servidor.
export const PRESENTACIONES = [
  { id: 'sola', nombre: 'Sola', descripcion: 'Solo la hamburguesa', precio: 0 },
  { id: 'con_papas', nombre: 'Con papas', descripcion: 'Papas a la francesa', precio: 45 },
  { id: 'combo', nombre: 'Combo', descripcion: 'Papas + refresco 600 ml', precio: 75 },
] as const;

export const EXTRAS = [
  { id: 'tocino', nombre: 'Tocino extra', precio: 25 },
  { id: 'queso', nombre: 'Queso extra', precio: 20 },
  { id: 'jalapenos', nombre: 'Jalapeños asados', precio: 15 },
] as const;

export const TASA_IVA = 0.16;

// Puntos Chuys necesarios para una recompensa (papas gratis)
export const META_PUNTOS = 100;

// Categorías que permiten elegir presentación y extras
export const CATEGORIAS_PERSONALIZABLES = ['Hamburguesas'];
