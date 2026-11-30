import { Link } from 'react-router';
import { motion } from 'motion/react';
import clsx from 'clsx';
import { ChevronRight, ReceiptText, UserRound } from 'lucide-react';
import { Boton, Esqueleto, Vacio } from '@/components/ui';
import { esActivo, usePedidos } from '@/hooks/queries';
import { dinero, ETIQUETA_ESTADO, ETIQUETA_TIPO, hora } from '@/lib/format';
import type { EstadoPedido } from '@/lib/types';

const colorEstado: Record<EstadoPedido, string> = {
  recibido: 'bg-chuys-orange/12 text-chuys-orange-dark',
  en_preparacion: 'bg-chuys-yellow/40 text-ink',
  listo: 'bg-chuys-green/15 text-green-700',
  entregado: 'bg-cream-2 text-ink/60',
  cancelado: 'bg-chuys-red/10 text-chuys-red',
};

function fechaCorta(iso: string): string {
  const d = new Date(iso);
  const hoy = new Date();
  if (d.toDateString() === hoy.toDateString()) {
    return 'Hoy, ' + hora(d);
  }
  return d.toLocaleDateString('es-MX', { day: 'numeric', month: 'short' }) + ', ' + hora(d);
}

export default function MisPedidos() {
  const { data: pedidos, isLoading } = usePedidos(10000);

  return (
    <div className="px-5 pt-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-extrabold">Mis pedidos</h1>
        <Link to="/cuenta" className="grid size-11 place-items-center rounded-2xl bg-white shadow-sm" aria-label="Mi cuenta">
          <UserRound className="size-5" />
        </Link>
      </div>

      {isLoading && (
        <div className="mt-5 space-y-3">
          {[1, 2, 3].map((n) => (
            <Esqueleto key={n} className="h-24 rounded-3xl" />
          ))}
        </div>
      )}

      {pedidos && pedidos.length === 0 && (
        <Vacio
          icono={<ReceiptText className="size-7" />}
          titulo="Aún no tienes pedidos"
          texto="Cuando pidas, aquí podrás seguirlo en vivo."
          accion={
            <Link to="/menu">
              <Boton>Hacer mi primer pedido</Boton>
            </Link>
          }
        />
      )}

      <ul className="mt-5 space-y-3">
        {pedidos?.map((p, i) => (
          <motion.li key={p.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i, 8) * 0.04 }}>
            <Link to={'/pedidos/' + p.id} className="flex items-center gap-4 rounded-3xl bg-white p-4 transition active:scale-[0.98]">
              <div className={clsx('grid size-12 shrink-0 place-items-center rounded-2xl font-display text-sm font-extrabold', esActivo(p.estado) ? 'bg-ink text-chuys-yellow' : 'bg-cream-2 text-ink/60')}>
                #{p.folio}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className={clsx('rounded-lg px-2 py-0.5 text-xs font-bold', colorEstado[p.estado])}>{ETIQUETA_ESTADO[p.estado]}</span>
                  <span className="text-xs text-ink/45">{ETIQUETA_TIPO[p.tipo]}</span>
                </div>
                <p className="mt-1 truncate text-sm font-semibold">
                  {p.detalles.map((d) => d.cantidad + '× ' + d.nombre_producto).join(', ')}
                </p>
                <p className="text-xs text-ink/45">{fechaCorta(p.created_at)}</p>
              </div>
              <div className="text-right">
                <p className="font-extrabold">{dinero(p.total)}</p>
                <ChevronRight className="ml-auto mt-1 size-4 text-ink/30" />
              </div>
            </Link>
          </motion.li>
        ))}
      </ul>
    </div>
  );
}
