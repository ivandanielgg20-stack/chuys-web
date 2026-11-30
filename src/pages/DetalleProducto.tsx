import { useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { AnimatePresence, motion } from 'motion/react';
import clsx from 'clsx';
import { Check, ChevronLeft, Clock, Heart, Plus, SearchX } from 'lucide-react';
import { ProductoImagen } from '@/components/ProductoImagen';
import { Boton, Contador, Esqueleto, Vacio } from '@/components/ui';
import { useProducto } from '@/hooks/queries';
import { CATEGORIAS_PERSONALIZABLES, EXTRAS, PRESENTACIONES } from '@/config';
import { dinero } from '@/lib/format';
import { precioUnitario } from '@/lib/pricing';
import { useCart } from '@/stores/cart';
import { toast } from '@/stores/toast';
import type { ExtraId, PresentacionId } from '@/lib/types';

export default function DetalleProducto() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: producto, isLoading, isError } = useProducto(Number(id));
  const agregar = useCart((s) => s.agregar);

  const [presentacion, setPresentacion] = useState<PresentacionId>('sola');
  const [extras, setExtras] = useState<ExtraId[]>([]);
  const [cantidad, setCantidad] = useState(1);
  const [notas, setNotas] = useState('');
  const [favorito, setFavorito] = useState(false);

  function regresar() {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate('/menu');
    }
  }

  if (isLoading) {
    return (
      <div>
        <Esqueleto className="h-80 rounded-none" />
        <div className="space-y-3 p-5">
          <Esqueleto className="h-8 w-48" />
          <Esqueleto className="h-4 w-full" />
          <Esqueleto className="h-16 w-full" />
        </div>
      </div>
    );
  }

  if (isError || !producto) {
    return (
      <Vacio
        icono={<SearchX className="size-7" />}
        titulo="Producto no encontrado"
        texto="Puede que ya no esté en el menú."
        accion={<Boton onClick={() => navigate('/menu')}>Ver menú</Boton>}
      />
    );
  }

  const personalizable = CATEGORIAS_PERSONALIZABLES.includes(producto.categoria ?? '');
  const unitario = precioUnitario(producto.precio, presentacion, extras);
  const total = unitario * cantidad;

  function alternarExtra(extra: ExtraId) {
    if (extras.includes(extra)) {
      setExtras(extras.filter((e) => e !== extra));
    } else {
      setExtras([...extras, extra]);
    }
  }

  function agregarAlCarrito() {
    if (!producto) {
      return;
    }
    agregar({ producto, cantidad, presentacion, extras, notas: notas.trim() });
    toast.exito(cantidad + '× ' + producto.nombre + ' en tu pedido');
    navigate(-1);
  }

  return (
    <div className="pb-32">
      {/* Foto */}
      <div className="relative">
        <motion.div layoutId={'foto-' + producto.id} className="h-80 overflow-hidden">
          <ProductoImagen producto={producto} className="size-full" tamanoIcono="size-24" />
        </motion.div>
        <div className="absolute inset-x-0 top-0 flex justify-between p-5">
          <button type="button" onClick={regresar} className="grid size-11 place-items-center rounded-2xl bg-white/90 shadow-lg backdrop-blur transition active:scale-90" aria-label="Regresar">
            <ChevronLeft className="size-5" />
          </button>
          <motion.button
            type="button"
            whileTap={{ scale: 0.8 }}
            onClick={() => setFavorito(!favorito)}
            className="grid size-11 place-items-center rounded-2xl bg-white/90 shadow-lg backdrop-blur"
            aria-label="Favorito"
          >
            <Heart className={clsx('size-5 transition', favorito && 'fill-chuys-red text-chuys-red')} />
          </motion.button>
        </div>
      </div>

      {/* Hoja de detalle */}
      <motion.div
        initial={{ y: 40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 300, damping: 30, delay: 0.05 }}
        className="relative -mt-8 rounded-t-[2rem] bg-cream px-5 pt-6"
      >
        <div className="flex flex-wrap gap-2">
          {producto.es_mas_pedido && <span className="rounded-lg bg-chuys-yellow px-2.5 py-1 text-xs font-bold">Más pedida</span>}
          <span className="flex items-center gap-1 rounded-lg bg-cream-2 px-2.5 py-1 text-xs font-semibold text-ink/70">
            <Clock className="size-3.5" /> {producto.tiempo_preparacion_min} min aprox.
          </span>
          {!producto.disponible && <span className="rounded-lg bg-chuys-red/10 px-2.5 py-1 text-xs font-bold text-chuys-red">Agotado</span>}
        </div>

        <div className="mt-3 flex items-start justify-between gap-4">
          <h1 className="text-[1.9rem] font-extrabold leading-tight">{producto.nombre}</h1>
          <span className="pt-1 text-2xl font-extrabold">{dinero(producto.precio)}</span>
        </div>
        {producto.descripcion && <p className="mt-2 text-[15px] leading-relaxed text-ink/60">{producto.descripcion}</p>}

        {personalizable && (
          <>
            <div className="mt-6 flex items-center justify-between">
              <h2 className="text-lg font-bold">Elige tu presentación</h2>
              <span className="text-xs font-semibold text-ink/45">Obligatorio</span>
            </div>
            <div className="mt-3 space-y-2.5">
              {PRESENTACIONES.map((p) => {
                const activo = presentacion === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setPresentacion(p.id)}
                    className={clsx(
                      'flex w-full items-center gap-3 rounded-2xl border-2 bg-white px-4 py-3.5 text-left transition',
                      activo ? 'border-ink' : 'border-transparent',
                    )}
                  >
                    <span className={clsx('grid size-6 place-items-center rounded-full border-2 transition', activo ? 'border-chuys-orange' : 'border-cream-3')}>
                      <AnimatePresence>
                        {activo && (
                          <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} className="size-3 rounded-full bg-chuys-orange" />
                        )}
                      </AnimatePresence>
                    </span>
                    <span className="flex-1">
                      <span className="block font-bold">{p.nombre}</span>
                      <span className="text-sm text-ink/50">{p.descripcion}</span>
                    </span>
                    <span className="font-bold">{p.precio === 0 ? 'Incluido' : '+' + dinero(p.precio)}</span>
                  </button>
                );
              })}
            </div>

            <h2 className="mt-6 text-lg font-bold">Extras</h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {EXTRAS.map((e) => {
                const activo = extras.includes(e.id);
                return (
                  <motion.button
                    key={e.id}
                    type="button"
                    layout
                    whileTap={{ scale: 0.93 }}
                    onClick={() => alternarExtra(e.id)}
                    className={clsx(
                      'flex items-center gap-1.5 rounded-full border px-4 py-2.5 text-sm font-semibold transition-colors',
                      activo ? 'border-ink bg-ink text-white' : 'border-cream-3 bg-white',
                    )}
                  >
                    {activo ? <Check className="size-4" /> : <Plus className="size-4" />}
                    {e.nombre} · +{dinero(e.precio)}
                  </motion.button>
                );
              })}
            </div>
          </>
        )}

        <h2 className="mt-6 text-lg font-bold">Indicaciones</h2>
        <input value={notas} onChange={(e) => setNotas(e.target.value.slice(0, 100))} className="input mt-3" placeholder="Ej. sin cebolla, salsa aparte" />
      </motion.div>

      {/* Barra de acción */}
      <div className="pb-safe fixed inset-x-0 bottom-0 z-40 mx-auto flex max-w-md gap-3 border-t border-cream-3/60 bg-white/95 px-5 pt-3 backdrop-blur-xl">
        <Contador valor={cantidad} onMas={() => setCantidad(cantidad + 1)} onMenos={() => setCantidad(cantidad - 1)} />
        <Boton tamano="lg" className="flex-1 justify-between" onClick={agregarAlCarrito} disabled={!producto.disponible}>
          <span>{producto.disponible ? 'Agregar' : 'Agotado'}</span>
          <motion.span key={total} initial={{ y: -8, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
            {dinero(total)}
          </motion.span>
        </Boton>
      </div>
    </div>
  );
}
