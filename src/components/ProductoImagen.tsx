import { useState } from 'react';
import clsx from 'clsx';
import { CupSoda, Flame, Popcorn, Sandwich, UtensilsCrossed } from 'lucide-react';
import { imagenProducto } from '@/lib/images';
import type { Producto } from '@/lib/types';

interface Props {
  producto: Pick<Producto, 'imagen_url' | 'categoria' | 'nombre'>;
  className?: string;
  tamanoIcono?: string;
}

/**
 * Foto del producto con carga progresiva (aparece con un fade al terminar de cargar).
 * Si el producto no tiene foto, dibuja una ilustración con el color de su categoría.
 */
export function ProductoImagen({ producto, className, tamanoIcono = 'size-10' }: Props) {
  const src = imagenProducto(producto);
  const [cargada, setCargada] = useState(false);

  if (src === null) {
    let Icono = UtensilsCrossed;
    let fondo = 'from-chuys-orange/25 to-chuys-yellow/30 text-chuys-orange';

    switch (producto.categoria) {
      case 'Bebidas':
        Icono = CupSoda;
        fondo = 'from-sky-200/60 to-chuys-yellow/25 text-sky-700';
        break;
      case 'Complementos':
        Icono = Popcorn;
        fondo = 'from-chuys-yellow/50 to-chuys-orange/20 text-chuys-orange-dark';
        break;
      case 'Cortes':
      case 'Costillitas':
        Icono = Flame;
        fondo = 'from-chuys-red/25 to-chuys-orange/25 text-chuys-red';
        break;
      case 'Hamburguesas':
        Icono = Sandwich;
        break;
    }

    return (
      <div className={clsx('grid place-items-center bg-gradient-to-br', fondo, className)}>
        <Icono className={tamanoIcono} strokeWidth={1.6} />
      </div>
    );
  }

  return (
    <div className={clsx('relative overflow-hidden bg-ink-3', className)}>
      <img
        src={src}
        alt={producto.nombre}
        loading="lazy"
        decoding="async"
        onLoad={() => setCargada(true)}
        className={clsx('size-full object-cover transition duration-500', cargada ? 'scale-100 opacity-100' : 'scale-105 opacity-0')}
      />
    </div>
  );
}
