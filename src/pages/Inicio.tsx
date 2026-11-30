import { useMemo, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router';
import { motion } from 'motion/react';
import { ChevronRight, Flame, Plus, Search, ShoppingBag, Star } from 'lucide-react';
import { Logo } from '@/components/Logo';
import { ProductoImagen } from '@/components/ProductoImagen';
import { Esqueleto, Segmentado } from '@/components/ui';
import { esActivo, useCategorias, usePedidos, useProductos } from '@/hooks/queries';
import { dinero, estaAbierto, ETIQUETA_ESTADO, primerNombre } from '@/lib/format';
import { NEGOCIO } from '@/config';
import { totalArticulos, useCart } from '@/stores/cart';
import { useAuth } from '@/stores/auth';
import { toast } from '@/stores/toast';
import type { Producto } from '@/lib/types';

const aparecer = {
  oculto: { opacity: 0, y: 14 },
  visible: (i: number) => ({ opacity: 1, y: 0, transition: { delay: 0.05 * i, type: 'spring' as const, stiffness: 380, damping: 32 } }),
};

export default function Inicio() {
  const user = useAuth((s) => s.user);
  const modo = useCart((s) => s.modo);
  const setModo = useCart((s) => s.setModo);
  const lineas = useCart((s) => s.lineas);
  const agregar = useCart((s) => s.agregar);
  const navigate = useNavigate();
  const [busqueda, setBusqueda] = useState('');

  const { data: productos, isLoading } = useProductos();
  const { data: categorias } = useCategorias();
  const { data: pedidos } = usePedidos(15000);

  // Pedido en curso del cliente (para el banner amarillo)
  const pedidoActivo = useMemo(() => {
    if (!pedidos || user?.rol !== 'cliente') {
      return null;
    }
    for (const p of pedidos) {
      if (esActivo(p.estado)) {
        return p;
      }
    }
    return null;
  }, [pedidos, user]);

  const masPedidos = useMemo(() => {
    if (!productos) {
      return [];
    }
    return productos.filter((p) => p.es_mas_pedido && p.disponible);
  }, [productos]);

  const complementos = useMemo(() => {
    if (!productos) {
      return [];
    }
    return productos.filter((p) => (p.categoria === 'Complementos' || p.categoria === 'Bebidas') && p.disponible).slice(0, 4);
  }, [productos]);

  function buscar(e: FormEvent) {
    e.preventDefault();
    navigate('/menu?q=' + encodeURIComponent(busqueda.trim()));
  }

  function agregarRapido(p: Producto) {
    agregar({ producto: p, cantidad: 1, presentacion: 'sola', extras: [], notas: '' });
    toast.exito(p.nombre + ' agregado', 'Toca el carrito para confirmar tu pedido');
  }

  const abierto = estaAbierto();
  const cantidadCarrito = totalArticulos(lineas);

  return (
    <div>
      {/* ---------- Encabezado oscuro ---------- */}
      <header className="relative overflow-hidden bg-ink px-5 pb-16 pt-6 text-white">
        <div
          className="pointer-events-none absolute inset-0"
          style={{ background: 'radial-gradient(circle at 100% 0%, rgb(240 124 34 / 0.22), transparent 45%)' }}
        />
        <div className="relative flex items-center justify-between">
          <Logo className="w-16" />
          <Link to="/carrito" className="relative grid size-12 place-items-center rounded-2xl bg-white/8 ring-1 ring-white/10 transition hover:bg-white/12" aria-label="Carrito">
            <ShoppingBag className="size-5" />
            {cantidadCarrito > 0 && (
              <motion.span
                key={cantidadCarrito}
                initial={{ scale: 0.3 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 700, damping: 16 }}
                className="absolute -right-1.5 -top-1.5 grid size-6 place-items-center rounded-full bg-chuys-orange text-xs font-bold"
              >
                {cantidadCarrito}
              </motion.span>
            )}
          </Link>
        </div>

        <motion.div initial="oculto" animate="visible" className="relative mt-5">
          <motion.p custom={0} variants={aparecer} className="text-sm text-white/60">
            {user ? 'Hola, ' + primerNombre(user.name) : 'Hola 👋'}
          </motion.p>
          <motion.h1 custom={1} variants={aparecer} className="mt-1 text-[2rem] font-extrabold leading-tight">
            ¿Qué se te antoja hoy?
          </motion.h1>
          <motion.p custom={2} variants={aparecer} className="mt-2 flex items-center gap-2 text-sm text-white/70">
            <span className={'relative size-2 rounded-full ' + (abierto ? 'bg-chuys-green' : 'bg-chuys-red')}>
              {abierto && <span className="absolute inset-0 animate-ping rounded-full bg-chuys-green" />}
            </span>
            {abierto ? 'Abierto ahora' : 'Cerrado · abre a la 1:00 pm'} · Los Viñedos, Torreón
          </motion.p>
          <motion.div custom={3} variants={aparecer} className="mt-5">
            <Segmentado
              id="modo-inicio"
              oscuro
              valor={modo}
              onChange={setModo}
              opciones={[
                { valor: 'para_llevar', etiqueta: 'Para llevar' },
                { valor: 'domicilio', etiqueta: 'A domicilio' },
              ]}
            />
          </motion.div>
        </motion.div>
      </header>

      {/* ---------- Contenido claro ---------- */}
      <div className="relative -mt-8 rounded-t-[2rem] bg-cream px-5 pt-6">
        <form onSubmit={buscar} className="relative">
          <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-ink/40" />
          <input value={busqueda} onChange={(e) => setBusqueda(e.target.value)} className="input pl-12" placeholder="Busca hamburguesas, costillitas..." />
        </form>

        {pedidoActivo && (
          <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: 'spring', stiffness: 400, damping: 28 }}>
            <Link to={'/pedidos/' + pedidoActivo.id} className="mt-4 flex items-center gap-3 rounded-3xl bg-chuys-yellow p-4 transition active:scale-[0.98]">
              <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-ink text-chuys-yellow">
                <Flame className="size-5" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-xs font-medium text-ink/70">Pedido #{pedidoActivo.folio} en curso</span>
                <span className="block truncate font-bold">
                  {ETIQUETA_ESTADO[pedidoActivo.estado]} · listo en ~{pedidoActivo.tiempo_estimado_min} min
                </span>
              </span>
              <ChevronRight className="size-5 shrink-0" />
            </Link>
          </motion.div>
        )}

        {/* Categorías */}
        <div className="no-scrollbar -mx-5 mt-5 flex gap-2 overflow-x-auto px-5">
          {categorias
            ? categorias.map((c, i) => (
                <motion.div key={c.id} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.04 * i }}>
                  <Link
                    to={'/menu?cat=' + c.id}
                    className={
                      'block whitespace-nowrap rounded-full px-5 py-2.5 text-sm font-semibold transition ' +
                      (i === 0 ? 'bg-ink text-white' : 'border border-cream-3 bg-white text-ink hover:border-ink/30')
                    }
                  >
                    {c.nombre}
                  </Link>
                </motion.div>
              ))
            : [1, 2, 3, 4].map((n) => <Esqueleto key={n} className="h-10 w-28 shrink-0 rounded-full" />)}
        </div>

        {/* Lo más pedido */}
        <div className="mt-7 flex items-end justify-between">
          <h2 className="text-xl font-extrabold">Lo más pedido</h2>
          <Link to="/menu" className="text-sm font-semibold text-chuys-orange-dark">
            Ver menú
          </Link>
        </div>

        <div className="no-scrollbar -mx-5 mt-3 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-2">
          {isLoading &&
            [1, 2].map((n) => (
              <div key={n} className="w-[230px] shrink-0">
                <Esqueleto className="h-[150px] rounded-3xl" />
                <Esqueleto className="mt-3 h-5 w-32" />
              </div>
            ))}
          {masPedidos.map((p, i) => (
            <motion.article
              key={p.id}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.06 * i, type: 'spring', stiffness: 300, damping: 28 }}
              className="w-[230px] shrink-0 snap-start overflow-hidden rounded-3xl bg-white shadow-[0_10px_30px_-18px_rgb(0_0_0/0.35)]"
            >
              <Link to={'/producto/' + p.id} className="block">
                <motion.div layoutId={'foto-' + p.id} className="h-[150px] overflow-hidden">
                  <ProductoImagen producto={p} className="size-full" />
                </motion.div>
              </Link>
              <div className="p-4">
                <Link to={'/producto/' + p.id}>
                  <h3 className="text-lg font-bold leading-tight">{p.nombre}</h3>
                  <p className="mt-1 line-clamp-1 text-sm text-ink/55">{p.descripcion}</p>
                </Link>
                <div className="mt-3 flex items-center justify-between">
                  <span className="text-xl font-extrabold">{dinero(p.precio)}</span>
                  <button
                    type="button"
                    onClick={() => agregarRapido(p)}
                    className="grid size-10 place-items-center rounded-xl bg-chuys-orange text-white shadow-lg shadow-chuys-orange/30 transition active:scale-90"
                    aria-label={'Agregar ' + p.nombre}
                  >
                    <Plus className="size-5" strokeWidth={2.6} />
                  </button>
                </div>
              </div>
            </motion.article>
          ))}
        </div>

        {/* Para acompañar */}
        {complementos.length > 0 && (
          <>
            <h2 className="mt-7 text-xl font-extrabold">Para acompañar</h2>
            <div className="mt-3 grid grid-cols-2 gap-3">
              {complementos.map((p) => (
                <Link key={p.id} to={'/producto/' + p.id} className="flex items-center gap-3 rounded-2xl bg-white p-3 transition active:scale-[0.98]">
                  <ProductoImagen producto={p} className="size-12 shrink-0 rounded-xl" tamanoIcono="size-6" />
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-bold">{p.nombre}</span>
                    <span className="text-sm text-ink/55">{dinero(p.precio)}</span>
                  </span>
                </Link>
              ))}
            </div>
          </>
        )}

        {/* Puntos */}
        <div className="mt-7 flex items-center gap-3 rounded-3xl bg-ink p-4 text-white">
          <span className="grid size-10 shrink-0 place-items-center rounded-full bg-chuys-yellow text-ink">
            <Star className="size-5 fill-current" />
          </span>
          <p className="text-sm">
            {user?.cliente ? (
              <>
                Tienes <b className="text-chuys-yellow">{user.cliente.puntos} puntos Chuys</b>. Ganas 1 punto por cada $10.
              </>
            ) : (
              <>Pide desde la app y gana <b className="text-chuys-yellow">puntos Chuys</b> en cada pedido.</>
            )}
          </p>
        </div>

        <p className="py-8 text-center text-xs text-ink/35">{NEGOCIO.nombre} · {NEGOCIO.sucursal}</p>
      </div>
    </div>
  );
}
