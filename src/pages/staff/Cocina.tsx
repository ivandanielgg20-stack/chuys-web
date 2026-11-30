import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'motion/react';
import { useIsMutating } from '@tanstack/react-query';
import clsx from 'clsx';
import { ChefHat, RefreshCw, Wifi, WifiOff, X } from 'lucide-react';
import { useCambiarEstado, usePedidos } from '@/hooks/queries';
import { ApiError } from '@/lib/api';
import { ETIQUETA_TIPO, minutosDesde, nombreExtra, nombrePresentacion } from '@/lib/format';
import { NEGOCIO } from '@/config';
import { toast } from '@/stores/toast';
import type { EstadoPedido, Pedido } from '@/lib/types';

interface Columna {
  estado: EstadoPedido;
  titulo: string;
  punto: string;
  barra: string;
}

const columnas: Columna[] = [
  { estado: 'recibido', titulo: 'Nuevos', punto: 'bg-chuys-orange', barra: 'bg-chuys-green' },
  { estado: 'en_preparacion', titulo: 'En preparación', punto: 'bg-chuys-yellow', barra: 'bg-chuys-yellow' },
  { estado: 'listo', titulo: 'Listos para entregar', punto: 'bg-chuys-green', barra: 'bg-chuys-green' },
];

// Siguiente estado y texto del botón de cada columna
function accionPara(estado: EstadoPedido): { siguiente: EstadoPedido; texto: string; clase: string } | null {
  switch (estado) {
    case 'recibido':
      return { siguiente: 'en_preparacion', texto: 'Empezar', clase: 'bg-chuys-orange text-ink' };
    case 'en_preparacion':
      return { siguiente: 'listo', texto: 'Marcar listo', clase: 'bg-chuys-yellow text-ink' };
    case 'listo':
      return { siguiente: 'entregado', texto: 'Entregado', clase: 'bg-chuys-green text-ink' };
    default:
      return null;
  }
}

// Color del tiempo de espera: verde < 8 min, amarillo < 15, rojo después
function colorTiempo(min: number): string {
  if (min < 8) {
    return 'bg-chuys-green/15 text-chuys-green';
  } else if (min < 15) {
    return 'bg-chuys-yellow/15 text-chuys-yellow';
  }
  return 'bg-chuys-red/20 text-[#ff6b5e]';
}

function Reloj() {
  const [ahora, setAhora] = useState(new Date());
  useEffect(() => {
    const t = window.setInterval(() => setAhora(new Date()), 1000);
    return () => window.clearInterval(t);
  }, []);
  let h = ahora.getHours() % 12;
  if (h === 0) {
    h = 12;
  }
  const m = ahora.getMinutes().toString().padStart(2, '0');
  return (
    <span className="font-display text-4xl font-extrabold tabular-nums text-chuys-yellow">
      {h}:{m}
    </span>
  );
}

export default function Cocina() {
  // Mientras se guarda un cambio de estado se pausa la consulta automática,
  // para que una respuesta vieja no "regrese" la tarjeta a su columna anterior
  const cambiosEnCurso = useIsMutating({ mutationKey: ['cambiar-estado'] });
  const { data: pedidos, isLoading, isError, isFetching, refetch, dataUpdatedAt } = usePedidos(cambiosEnCurso > 0 ? false : 4000);
  const cambiarEstado = useCambiarEstado();
  const [ahora, setAhora] = useState(Date.now());

  useEffect(() => {
    const t = window.setInterval(() => setAhora(Date.now()), 15000);
    return () => window.clearInterval(t);
  }, []);

  // Agrupa los pedidos activos por estado; los más viejos primero
  const porEstado = useMemo(() => {
    const grupos: Record<string, Pedido[]> = { recibido: [], en_preparacion: [], listo: [] };
    if (pedidos) {
      for (const p of pedidos) {
        if (grupos[p.estado]) {
          grupos[p.estado].push(p);
        }
      }
    }
    for (const clave of Object.keys(grupos)) {
      grupos[clave].sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
    }
    return grupos;
  }, [pedidos]);

  const enCola = porEstado.recibido.length + porEstado.en_preparacion.length;

  let promedio = 0;
  const activos = [...porEstado.recibido, ...porEstado.en_preparacion];
  if (activos.length > 0) {
    let suma = 0;
    for (const p of activos) {
      suma += minutosDesde(p.created_at, ahora);
    }
    promedio = Math.round(suma / activos.length);
  }

  function mover(p: Pedido, estado: EstadoPedido) {
    cambiarEstado.mutate(
      { id: p.id, estado },
      {
        onError: (err) => {
          const mensaje = err instanceof ApiError ? err.detalle : 'Intenta de nuevo';
          toast.error('No se pudo actualizar #' + p.folio, mensaje);
        },
      },
    );
  }

  const conectado = !isError;
  const segundosDesdeActualizacion = Math.round((ahora - dataUpdatedAt) / 1000);

  return (
    <div className="min-h-dvh bg-ink-2 text-white">
      {/* Encabezado */}
      <header className="sticky top-0 z-20 flex flex-wrap items-center gap-6 border-b border-white/8 bg-ink-2/95 px-6 py-4 backdrop-blur">
        <div className="flex items-center gap-3">
          <span className="grid size-11 place-items-center rounded-2xl bg-chuys-orange/15 text-chuys-orange">
            <ChefHat className="size-6" />
          </span>
          <div>
            <h1 className="text-2xl font-extrabold">Pedidos en cocina</h1>
            <p className="text-sm text-white/50">{NEGOCIO.sucursal} · Pantalla de plancha</p>
          </div>
        </div>

        <div className="ml-auto flex items-center gap-8">
          <div className="text-right">
            <p className="text-xs text-white/50">Espera promedio</p>
            <p className="text-lg font-bold">{promedio} min</p>
          </div>
          <div className="text-right">
            <p className="text-xs text-white/50">En cola</p>
            <p className="text-lg font-bold">{enCola} pedidos</p>
          </div>
          <button
            type="button"
            onClick={() => refetch()}
            title={conectado ? 'Sincronizado hace ' + Math.max(segundosDesdeActualizacion, 0) + ' s' : 'Sin conexión'}
            className={clsx('flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold', conectado ? 'bg-chuys-green/10 text-chuys-green' : 'bg-chuys-red/15 text-[#ff6b5e]')}
          >
            {conectado ? <Wifi className="size-4" /> : <WifiOff className="size-4" />}
            {isFetching ? <RefreshCw className="size-3.5 animate-spin" /> : 'En vivo'}
          </button>
          <Reloj />
        </div>
      </header>

      {/* Tablero */}
      <LayoutGroup>
        <div className="grid gap-5 p-6 lg:grid-cols-3">
          {columnas.map((col) => {
            const lista = porEstado[col.estado];
            return (
              <section key={col.estado} className="flex min-h-[60vh] flex-col rounded-3xl bg-ink p-4">
                <div className="mb-4 flex items-center justify-between px-1">
                  <h2 className="flex items-center gap-2.5 text-lg font-bold">
                    <span className={clsx('size-2.5 rounded-full', col.punto)} />
                    {col.titulo}
                  </h2>
                  <motion.span key={lista.length} initial={{ scale: 1.4 }} animate={{ scale: 1 }} className="grid size-8 place-items-center rounded-full bg-white/8 text-sm font-bold">
                    {lista.length}
                  </motion.span>
                </div>

                {isLoading && <div className="skeleton-dark h-40 rounded-2xl" />}

                <div className="flex flex-1 flex-col gap-4">
                  <AnimatePresence mode="popLayout">
                    {lista.map((p) => (
                      <TarjetaPedido key={p.id} pedido={p} barra={col.barra} ahora={ahora} onMover={mover} />
                    ))}
                  </AnimatePresence>
                  {!isLoading && lista.length === 0 && <p className="py-10 text-center text-sm text-white/25">Sin pedidos</p>}
                </div>
              </section>
            );
          })}
        </div>
      </LayoutGroup>
    </div>
  );
}

interface TarjetaProps {
  pedido: Pedido;
  barra: string;
  ahora: number;
  onMover: (p: Pedido, estado: EstadoPedido) => void;
}

function TarjetaPedido({ pedido: p, barra, ahora, onMover }: TarjetaProps) {
  const minutos = minutosDesde(p.created_at, ahora);
  const accion = accionPara(p.estado);

  let subtitulo = ETIQUETA_TIPO[p.tipo];
  if (p.cliente && p.cliente.nombre) {
    subtitulo += ' · ' + p.cliente.nombre;
  }
  if (p.mesa) {
    subtitulo += ' · Mesa ' + p.mesa;
  }

  return (
    <motion.article
      layout
      layoutId={'pedido-' + p.id}
      initial={{ opacity: 0, scale: 0.9, y: -12 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
      className="relative overflow-hidden rounded-2xl bg-ink-3 p-4 pt-5"
    >
      <span className={clsx('absolute inset-x-0 top-0 h-1.5', minutos >= 15 ? 'bg-chuys-red' : barra)} />

      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="font-display text-2xl font-extrabold">#{p.folio}</span>
          <span className="rounded-md bg-chuys-yellow/15 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide text-chuys-yellow">{p.canal}</span>
        </div>
        <span className={clsx('rounded-lg px-2.5 py-1 text-sm font-bold tabular-nums', colorTiempo(minutos))}>{minutos} min</span>
      </div>
      <p className="mt-1 text-sm text-white/50">{subtitulo}</p>

      <ul className="mt-3 space-y-2">
        {p.detalles.map((d) => (
          <li key={d.id}>
            <p className="font-semibold">
              <span className="text-chuys-orange">{d.cantidad}×</span> {d.nombre_producto}
            </p>
            {d.presentacion !== 'sola' && <p className="pl-6 text-sm font-semibold text-chuys-yellow">→ {nombrePresentacion(d.presentacion)}</p>}
            {d.extras?.map((e) => (
              <p key={e} className="pl-6 text-sm font-semibold text-chuys-yellow">
                → {nombreExtra(e)}
              </p>
            ))}
            {d.notas && <p className="pl-6 text-sm font-semibold text-chuys-yellow">→ {d.notas}</p>}
          </li>
        ))}
      </ul>
      {p.notas && <p className="mt-3 rounded-xl bg-white/5 px-3 py-2 text-sm text-white/70">Nota: {p.notas}</p>}

      {accion && (
        <div className="mt-4 flex gap-2">
          <motion.button
            type="button"
            whileTap={{ scale: 0.96 }}
            onClick={() => onMover(p, accion.siguiente)}
            className={clsx('h-12 flex-1 rounded-xl text-base font-bold transition hover:brightness-105', accion.clase)}
          >
            {accion.texto}
          </motion.button>
          {p.estado !== 'listo' && (
            <button
              type="button"
              onClick={() => {
                if (window.confirm('¿Cancelar el pedido #' + p.folio + '?')) {
                  onMover(p, 'cancelado');
                }
              }}
              className="grid size-12 place-items-center rounded-xl bg-white/5 text-white/40 transition hover:bg-chuys-red/20 hover:text-[#ff6b5e]"
              title="Cancelar pedido"
            >
              <X className="size-5" />
            </button>
          )}
        </div>
      )}
    </motion.article>
  );
}
