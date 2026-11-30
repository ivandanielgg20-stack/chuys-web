import { EXTRAS, PRESENTACIONES, TASA_IVA } from '@/config';

export function precioPresentacion(id: string): number {
  for (const p of PRESENTACIONES) {
    if (p.id === id) {
      return p.precio;
    }
  }
  return 0;
}

export function precioExtra(id: string): number {
  for (const e of EXTRAS) {
    if (e.id === id) {
      return e.precio;
    }
  }
  return 0;
}

// Misma fórmula que PedidoService::crear() en Laravel
export function precioUnitario(precioBase: number, presentacion: string, extras: string[]): number {
  let precio = precioBase + precioPresentacion(presentacion);
  for (const extra of extras) {
    precio += precioExtra(extra);
  }
  return precio;
}

// Los precios incluyen IVA: se desglosa el 16 %
export function desglose(total: number): { subtotal: number; iva: number; total: number } {
  const subtotal = Math.round((total / (1 + TASA_IVA)) * 100) / 100;
  const iva = Math.round((total - subtotal) * 100) / 100;
  return { subtotal, iva, total };
}
