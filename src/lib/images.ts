import burger from '@/assets/burger.webp';
import cortes from '@/assets/cortes.webp';
import type { Producto } from '@/lib/types';

/**
 * Imagen para un producto: primero la que venga de la API (imagen_url);
 * si no tiene, una foto de la marca según su categoría; si no hay, null
 * (se dibuja una ilustración con ícono).
 */
export function imagenProducto(p: Pick<Producto, 'imagen_url' | 'categoria'>): string | null {
  if (p.imagen_url) {
    return p.imagen_url;
  }
  switch (p.categoria) {
    case 'Hamburguesas':
      return burger;
    case 'Costillitas':
    case 'Cortes':
      return cortes;
    default:
      return null;
  }
}

export const fotos = { burger, cortes };
