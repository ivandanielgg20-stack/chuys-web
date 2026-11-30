import type { EstadoPedido, MetodoPago, PresentacionId, TipoPedido } from '@/lib/types';
import { EXTRAS, NEGOCIO, PRESENTACIONES } from '@/config';

// $189   o   $446.55
export function dinero(valor: number, siempreDecimales = false): string {
  const tieneCentavos = Math.round(valor * 100) % 100 !== 0;
  let decimales = 0;
  if (tieneCentavos || siempreDecimales) {
    decimales = 2;
  }
  return '$' + valor.toLocaleString('es-MX', { minimumFractionDigits: decimales, maximumFractionDigits: decimales });
}

// 7:58 pm
export function hora(fecha: Date | string): string {
  const d = typeof fecha === 'string' ? new Date(fecha) : fecha;
  let h = d.getHours();
  const m = d.getMinutes().toString().padStart(2, '0');
  let sufijo = 'am';
  if (h >= 12) {
    sufijo = 'pm';
  }
  if (h === 0) {
    h = 12;
  } else if (h > 12) {
    h = h - 12;
  }
  return h + ':' + m + ' ' + sufijo;
}

export function minutosDesde(fecha: string, ahora: number = Date.now()): number {
  const diff = ahora - new Date(fecha).getTime();
  if (diff < 0) {
    return 0;
  }
  return Math.floor(diff / 60000);
}

export function nombrePresentacion(id: PresentacionId | string): string {
  for (const p of PRESENTACIONES) {
    if (p.id === id) {
      return p.nombre;
    }
  }
  return id;
}

export function nombreExtra(id: string): string {
  for (const e of EXTRAS) {
    if (e.id === id) {
      return e.nombre;
    }
  }
  return id;
}

// "Combo · Tocino extra"
export function resumenPersonalizacion(presentacion: string, extras: string[] | null, notas?: string | null): string {
  const partes: string[] = [];
  if (presentacion !== 'sola') {
    partes.push(nombrePresentacion(presentacion));
  }
  if (extras) {
    for (const e of extras) {
      partes.push(nombreExtra(e));
    }
  }
  if (notas) {
    partes.push(notas);
  }
  return partes.join(' · ');
}

export const ETIQUETA_ESTADO: Record<EstadoPedido, string> = {
  recibido: 'Recibido',
  en_preparacion: 'En la plancha',
  listo: 'Listo',
  entregado: 'Entregado',
  cancelado: 'Cancelado',
};

export const ETIQUETA_TIPO: Record<TipoPedido, string> = {
  para_llevar: 'Para llevar',
  domicilio: 'A domicilio',
  comedor: 'Comedor',
};

export const ETIQUETA_PAGO: Record<MetodoPago, string> = {
  tarjeta: 'Tarjeta',
  efectivo: 'Efectivo',
  transferencia: 'Transferencia',
};

export function estaAbierto(fecha: Date = new Date()): boolean {
  const h = fecha.getHours();
  if (h >= NEGOCIO.horaApertura && h < NEGOCIO.horaCierre) {
    return true;
  }
  return false;
}

export function saludo(fecha: Date = new Date()): string {
  const h = fecha.getHours();
  if (h < 12) {
    return 'Buenos días';
  } else if (h < 19) {
    return 'Buenas tardes';
  }
  return 'Buenas noches';
}

export function primerNombre(nombre: string | undefined | null): string {
  if (!nombre) {
    return '';
  }
  return nombre.trim().split(' ')[0];
}
