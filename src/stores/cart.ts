import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { ExtraId, PresentacionId, Producto } from '@/lib/types';
import { precioUnitario } from '@/lib/pricing';

export interface LineaCarrito {
  clave: string;
  producto: Pick<Producto, 'id' | 'nombre' | 'precio' | 'categoria' | 'imagen_url' | 'tiempo_preparacion_min'>;
  cantidad: number;
  presentacion: PresentacionId;
  extras: ExtraId[];
  notas: string;
}

export type ModoEntrega = 'para_llevar' | 'domicilio';

interface CartState {
  lineas: LineaCarrito[];
  modo: ModoEntrega;
  agregar: (linea: Omit<LineaCarrito, 'clave'>) => void;
  incrementar: (clave: string) => void;
  decrementar: (clave: string) => void;
  quitar: (clave: string) => void;
  vaciar: () => void;
  setModo: (modo: ModoEntrega) => void;
}

/**
 * Dos líneas son la misma si es el mismo producto con la misma presentación,
 * los mismos extras y las mismas notas. Así "Doble Chuys combo" y
 * "Doble Chuys sola" quedan como renglones separados.
 */
export function claveLinea(productoId: number, presentacion: string, extras: string[], notas: string): string {
  const extrasOrdenados = [...extras].sort().join('+');
  return productoId + '|' + presentacion + '|' + extrasOrdenados + '|' + notas.trim();
}

export const useCart = create<CartState>()(
  persist(
    (set, get) => ({
      lineas: [],
      modo: 'para_llevar',

      agregar: (nueva) => {
        const clave = claveLinea(nueva.producto.id, nueva.presentacion, nueva.extras, nueva.notas);
        const lineas = [...get().lineas];
        let encontrada = false;

        for (let i = 0; i < lineas.length; i++) {
          if (lineas[i].clave === clave) {
            lineas[i] = { ...lineas[i], cantidad: Math.min(lineas[i].cantidad + nueva.cantidad, 20) };
            encontrada = true;
            break;
          }
        }

        if (!encontrada) {
          lineas.push({ ...nueva, clave });
        }

        set({ lineas });
      },

      incrementar: (clave) => {
        const lineas = get().lineas.map((l) => {
          if (l.clave === clave && l.cantidad < 20) {
            return { ...l, cantidad: l.cantidad + 1 };
          }
          return l;
        });
        set({ lineas });
      },

      decrementar: (clave) => {
        const lineas: LineaCarrito[] = [];
        for (const l of get().lineas) {
          if (l.clave !== clave) {
            lineas.push(l);
          } else if (l.cantidad > 1) {
            lineas.push({ ...l, cantidad: l.cantidad - 1 });
          }
          // si la cantidad era 1, la línea se elimina
        }
        set({ lineas });
      },

      quitar: (clave) => set({ lineas: get().lineas.filter((l) => l.clave !== clave) }),
      vaciar: () => set({ lineas: [] }),
      setModo: (modo) => set({ modo }),
    }),
    { name: 'chuys-carrito' },
  ),
);

export function totalArticulos(lineas: LineaCarrito[]): number {
  let total = 0;
  for (const l of lineas) {
    total += l.cantidad;
  }
  return total;
}

export function importeLinea(l: LineaCarrito): number {
  return precioUnitario(l.producto.precio, l.presentacion, l.extras) * l.cantidad;
}
