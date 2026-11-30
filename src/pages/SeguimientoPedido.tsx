import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { AnimatePresence, motion } from 'motion/react';
import clsx from 'clsx';
import { Check, ChevronDown, ChevronLeft, Navigation, Phone, ReceiptText, RefreshCw, X } from 'lucide-react';
import { AnilloProgreso } from '@/components/AnilloProgreso';
import { Boton, Esqueleto, Vacio } from '@/components/ui';
import { esActivo, usePedido } from '@/hooks/queries';
import { dinero, ETIQUETA_PAGO, hora, minutosDesde, resumenPersonalizacion } from '@/lib/format';
import { NEGOCIO } from '@/config';
import type { EstadoPedido, Pedido } from '@/lib/types';

const PASOS: { estado: EstadoPedido; titulo: string }[] = [
  { estado: 'recibido', titulo: 'Pedido recibido' },
  { estado: 'en_preparacion', titulo: 'En la plancha' },
  { estado: 'listo', titulo: 'Listo' },
  { estado: 'entregado', titulo: 'Entregado' },
];

function indicePaso(estado: EstadoPedido): number {
  for (let i = 0; i < PASOS.length; i++) {
    if (PASOS[i].estado === estado) {
      return i;
    }
  }
  return -1;
}

function tituloPrincipal(p: Pedido): string {
  switch (p.estado) {
    case 'recibido':
      return 'Recibimos tu pedido';
    case 'en_preparacion':
      return 'Tu pedido está en la plancha';
    case 'listo':
      return p.tipo === 'domicilio' ? 'Tu pedido va en camino' : '¡Listo para recoger!';
    case 'entregado':
      return '¡Buen provecho!';
    case 'cancelado':
      return 'Pedido cancelado';
  }
}

export default function SeguimientoPedido() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: pedido, isLoading, isError, isFetching, refetch } = usePedido(Number(id));
  const [ahora, setAhora] = useState(Date.now());
  const [verDetalle, setVerDetalle] = useState(false);

  // Reloj para que los minutos se actualicen solos
  useEffect(() => {
    const t = window.setInterval(() => setAhora(Date.now()), 20000);
    return () => window.clearInterval(t);
  }, []);

  if (isLoading) {
    return (
      <div className="bg-ink p-5 pb-10">
        <Esqueleto oscuro className="mx-auto mt-16 size-44 rounded-full" />
        <Esqueleto oscuro className="mx-auto mt-6 h-8 w-64" />
      </div>
    );
  }

  if (isError || !pedido) {
    return (
      <Vacio
        icono={<ReceiptText className="size-7" />}
        titulo="No encontramos este pedido"
        texto="Revisa tus pedidos recientes."
        accion={<Boton onClick={() => navigate('/pedidos')}>Mis pedidos</Boton>}
      />
    );
  }

  const transcurridos = minutosDesde(pedido.created_at, ahora);
  let restantes = pedido.tiempo_estimado_min - transcurridos;
  if (restantes < 1) {
    restantes = 1;
  }

  let progreso = 0;
  if (pedido.estado === 'recibido') {
    progreso = 0.15;
  } else if (pedido.estado === 'en_preparacion') {
    progreso = Math.max(0.3, Math.min(0.85, transcurridos / Math.max(pedido.tiempo_estimado_min, 1)));
  } else if (pedido.estado === 'listo' || pedido.estado === 'entregado') {
    progreso = 1;
  }

  const activo = esActivo(pedido.estado);
  const pasoActual = indicePaso(pedido.estado);
  const horaEstimada = new Date(new Date(pedido.created_at).getTime() + pedido.tiempo_estimado_min * 60000);
  const codigo = pedido.codigo_recoger.replace('-', '·');

  return (
    <div>
      {/* ---------- Parte oscura ---------- */}
      <section className="relative overflow-hidden bg-ink px-5 pb-16 pt-6 text-white">
        <div
          className="pointer-events-none absolute inset-0"
          style={{ background: 'radial-gradient(circle at 50% 45%, rgb(240 124 34 / 0.16), transparent 50%)' }}
        />
        <div className="relative flex items-center justify-between">
          <button type="button" onClick={() => navigate('/pedidos')} className="grid size-11 place-items-center rounded-2xl bg-white/8 ring-1 ring-white/10" aria-label="Regresar">
            <ChevronLeft className="size-5" />
          </button>
          <h1 className="text-base font-bold">Pedido #{pedido.folio}</h1>
          <button type="button" onClick={() => refetch()} className="grid size-11 place-items-center rounded-2xl bg-white/8 ring-1 ring-white/10" aria-label="Actualizar">
            <RefreshCw className={clsx('size-5', isFetching && 'animate-spin')} />
          </button>
        </div>

        <div className="relative mt-8 grid place-items-center">
          {pedido.estado === 'cancelado' ? (
            <div className="grid size-44 place-items-center rounded-full bg-chuys-red/15">
              <X className="size-16 text-chuys-red" />
            </div>
          ) : (
            <AnilloProgreso progreso={progreso}>
              <AnimatePresence mode="wait">
                {activo && pedido.estado !== 'listo' ? (
                  <motion.div key="min" initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.8 }}>
                    <span className="block font-display text-6xl font-extrabold leading-none">{restantes}</span>
                    <span className="text-sm text-white/55">min aprox.</span>
                  </motion.div>
                ) : (
                  <motion.div key="ok" initial={{ opacity: 0, scale: 0.5, rotate: -30 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 300, damping: 14 }}>
                    <span className="grid size-20 place-items-center rounded-full bg-chuys-orange">
                      <Check className="size-10" strokeWidth={3} />
                    </span>
                  </motion.div>
                )}
              </AnimatePresence>
            </AnilloProgreso>
          )}

          <AnimatePresence mode="wait">
            <motion.h2
              key={pedido.estado}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="mt-6 text-center text-[1.65rem] font-extrabold"
            >
              {tituloPrincipal(pedido)}
            </motion.h2>
          </AnimatePresence>
          <p className="mt-1 text-center text-sm text-white/55">
            {pedido.tipo === 'domicilio' ? 'Entrega a domicilio' : 'Recoger en ' + NEGOCIO.sucursal}
            {activo && ' · Hora estimada ' + hora(horaEstimada)}
          </p>
        </div>
      </section>

      {/* ---------- Parte clara ---------- */}
      <section className="relative -mt-8 rounded-t-[2rem] bg-cream px-5 pt-6">
        {pedido.estado !== 'cancelado' && (
          <ol className="relative">
            {PASOS.map((paso, i) => {
              const hecho = i < pasoActual || pedido.estado === 'entregado';
              const actual = i === pasoActual && pedido.estado !== 'entregado';
              const ultimo = i === PASOS.length - 1;
              let tituloPaso = paso.titulo;
              if (paso.estado === 'listo') {
                tituloPaso = pedido.tipo === 'domicilio' ? 'En camino' : 'Listo para recoger';
              }
              return (
                <li key={paso.estado} className="relative flex items-center gap-4 pb-6 last:pb-0">
                  {!ultimo && (
                    <span className="absolute left-[13px] top-7 h-[calc(100%-20px)] w-0.5 bg-cream-3">
                      <motion.span
                        className="absolute inset-x-0 top-0 bg-ink"
                        initial={{ height: 0 }}
                        animate={{ height: hecho ? '100%' : '0%' }}
                        transition={{ duration: 0.6, delay: 0.1 * i }}
                      />
                    </span>
                  )}
                  <motion.span
                    initial={false}
                    animate={{ scale: actual ? 1.08 : 1 }}
                    className={clsx(
                      'relative z-10 grid size-7 shrink-0 place-items-center rounded-full border-2 transition-colors',
                      hecho && 'border-ink bg-ink text-white',
                      actual && 'animate-pulse-ring border-chuys-orange bg-chuys-orange',
                      !hecho && !actual && 'border-cream-3 bg-cream',
                    )}
                  >
                    {hecho && <Check className="size-4" strokeWidth={3} />}
                  </motion.span>
                  <span className={clsx('flex-1 font-semibold', !hecho && !actual && 'text-ink/40')}>{tituloPaso}</span>
                  <span className={clsx('text-sm', actual ? 'font-bold text-chuys-orange-dark' : 'text-ink/50')}>
                    {i === 0 ? hora(pedido.created_at) : actual ? 'Ahora' : ''}
                  </span>
                </li>
              );
            })}
          </ol>
        )}

        {/* Código para recoger */}
        <div className="mt-6 flex items-center justify-between rounded-3xl border-2 border-dashed border-cream-3 bg-white p-5">
          <div>
            <p className="text-xs font-medium text-ink/50">{pedido.tipo === 'domicilio' ? 'Código de entrega' : 'Código para recoger en caja'}</p>
            <p className="mt-1 font-mono text-4xl font-bold tracking-wider">{codigo}</p>
          </div>
          <div className="text-right">
            <p className="text-xs text-ink/50">{pedido.total_articulos} artículos</p>
            <p className="mt-1 font-bold">
              {dinero(pedido.total)} · {ETIQUETA_PAGO[pedido.metodo_pago]}
            </p>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3">
          <Link to="/ubicacion">
            <Boton variante="negro" className="w-full">
              <Navigation className="size-4" /> Cómo llegar
            </Boton>
          </Link>
          <a href={NEGOCIO.telefono ? 'tel:' + NEGOCIO.telefono : undefined} aria-disabled={!NEGOCIO.telefono}>
            <Boton variante="claro" className="w-full" disabled={!NEGOCIO.telefono}>
              <Phone className="size-4" /> Llamar
            </Boton>
          </a>
        </div>

        {/* Detalle */}
        <button type="button" onClick={() => setVerDetalle(!verDetalle)} className="mt-6 flex w-full items-center justify-between py-2 font-bold">
          Detalle del pedido
          <motion.span animate={{ rotate: verDetalle ? 180 : 0 }}>
            <ChevronDown className="size-5" />
          </motion.span>
        </button>
        <AnimatePresence initial={false}>
          {verDetalle && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
              <ul className="space-y-2 rounded-3xl bg-white p-4">
                {pedido.detalles.map((d) => (
                  <li key={d.id} className="flex justify-between gap-3 text-sm">
                    <span>
                      <b className="text-chuys-orange-dark">{d.cantidad}×</b> {d.nombre_producto}
                      {resumenPersonalizacion(d.presentacion, d.extras, d.notas) && (
                        <span className="block text-xs text-ink/50">{resumenPersonalizacion(d.presentacion, d.extras, d.notas)}</span>
                      )}
                    </span>
                    <span className="font-semibold">{dinero(d.importe)}</span>
                  </li>
                ))}
                <li className="flex justify-between border-t border-cream-2 pt-2 text-sm text-ink/55">
                  <span>Subtotal / IVA 16%</span>
                  <span>
                    {dinero(pedido.subtotal, true)} / {dinero(pedido.iva, true)}
                  </span>
                </li>
                <li className="flex justify-between text-base font-extrabold">
                  <span>Total</span>
                  <span>{dinero(pedido.total, true)}</span>
                </li>
              </ul>
            </motion.div>
          )}
        </AnimatePresence>
        <div className="h-6" />
      </section>
    </div>
  );
}
