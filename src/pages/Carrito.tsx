import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { AnimatePresence, motion } from 'motion/react';
import clsx from 'clsx';
import { ArrowLeftRight, Banknote, ChevronLeft, CreditCard, MapPin, ShoppingBag, Star, Store } from 'lucide-react';
import { ProductoImagen } from '@/components/ProductoImagen';
import { Boton, Contador, Segmentado, Vacio } from '@/components/ui';
import { useCrearPedido } from '@/hooks/queries';
import { ApiError } from '@/lib/api';
import { desglose, precioUnitario } from '@/lib/pricing';
import { dinero, resumenPersonalizacion } from '@/lib/format';
import { META_PUNTOS, NEGOCIO } from '@/config';
import { importeLinea, useCart } from '@/stores/cart';
import { useAuth } from '@/stores/auth';
import { toast } from '@/stores/toast';
import type { MetodoPago } from '@/lib/types';

const metodos: { valor: MetodoPago; etiqueta: string; Icono: typeof CreditCard }[] = [
  { valor: 'tarjeta', etiqueta: 'Tarjeta', Icono: CreditCard },
  { valor: 'efectivo', etiqueta: 'Efectivo', Icono: Banknote },
  { valor: 'transferencia', etiqueta: 'Transferencia', Icono: ArrowLeftRight },
];

export default function Carrito() {
  const navigate = useNavigate();
  const { lineas, modo, setModo, incrementar, decrementar, vaciar } = useCart();
  const user = useAuth((s) => s.user);
  const crearPedido = useCrearPedido();

  const [metodo, setMetodo] = useState<MetodoPago>('tarjeta');
  const [direccion, setDireccion] = useState('');
  const [notas, setNotas] = useState('');
  const [errorDireccion, setErrorDireccion] = useState('');

  // Precarga la dirección guardada del cliente
  useEffect(() => {
    if (user?.cliente?.direccion && direccion === '') {
      setDireccion(user.cliente.direccion);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  let total = 0;
  let tiempoMax = 0;
  for (const l of lineas) {
    total += importeLinea(l);
    if (l.producto.tiempo_preparacion_min > tiempoMax) {
      tiempoMax = l.producto.tiempo_preparacion_min;
    }
  }
  const { subtotal, iva } = desglose(total);
  const puntosGanados = Math.round(total / 10);

  let puntosActuales = 0;
  if (user?.cliente) {
    puntosActuales = user.cliente.puntos;
  }
  let faltan = META_PUNTOS - ((puntosActuales + puntosGanados) % META_PUNTOS);
  if (faltan === META_PUNTOS) {
    faltan = 0;
  }

  async function confirmar() {
    // Sin sesión: primero inicia sesión y regresa aquí
    if (!user) {
      navigate('/login?next=/carrito');
      return;
    }
    if (user.rol !== 'cliente') {
      toast.info('Los pedidos de personal se capturan en mostrador');
      return;
    }
    if (modo === 'domicilio' && direccion.trim() === '') {
      setErrorDireccion('Escribe la dirección de entrega');
      return;
    }
    setErrorDireccion('');

    try {
      const pedido = await crearPedido.mutateAsync({
        tipo: modo,
        metodo_pago: metodo,
        direccion_entrega: modo === 'domicilio' ? direccion.trim() : null,
        notas: notas.trim() || null,
        items: lineas.map((l) => ({
          producto_id: l.producto.id,
          cantidad: l.cantidad,
          presentacion: l.presentacion,
          extras: l.extras,
          notas: l.notas || null,
        })),
      });
      vaciar();
      toast.exito('¡Pedido #' + pedido.folio + ' confirmado!', 'Ya lo recibimos en cocina');
      navigate('/pedidos/' + pedido.id, { replace: true });
    } catch (err) {
      if (err instanceof ApiError) {
        toast.error('No se pudo confirmar', err.detalle);
      } else {
        toast.error('Ocurrió un error inesperado');
      }
    }
  }

  return (
    <div className="min-h-dvh pb-40">
      <header className="flex items-center justify-between px-5 pb-2 pt-6">
        <button type="button" onClick={() => navigate(-1)} className="grid size-11 place-items-center rounded-2xl bg-white shadow-sm transition active:scale-90" aria-label="Regresar">
          <ChevronLeft className="size-5" />
        </button>
        <h1 className="text-2xl font-extrabold">Tu pedido</h1>
        <button type="button" onClick={vaciar} disabled={lineas.length === 0} className="text-sm font-semibold text-ink/55 disabled:opacity-0">
          Vaciar
        </button>
      </header>

      {lineas.length === 0 ? (
        <Vacio
          icono={<ShoppingBag className="size-7" />}
          titulo="Tu pedido está vacío"
          texto="Agrega una Doble Chuys o unas costillitas para empezar."
          accion={
            <Link to="/menu">
              <Boton>Ver menú</Boton>
            </Link>
          }
        />
      ) : (
        <div className="px-5">
          {/* Productos */}
          <motion.ul layout className="mt-3 space-y-3">
            <AnimatePresence initial={false}>
              {lineas.map((l) => (
                <motion.li
                  key={l.clave}
                  layout
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -60, transition: { duration: 0.2 } }}
                  className="flex items-center gap-3 rounded-3xl bg-white p-3"
                >
                  <ProductoImagen producto={l.producto} className="size-16 shrink-0 rounded-2xl" tamanoIcono="size-7" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-bold">{l.producto.nombre}</p>
                    <p className="truncate text-xs text-ink/50">{resumenPersonalizacion(l.presentacion, l.extras, l.notas) || 'Sola'}</p>
                    <p className="mt-0.5 font-bold">{dinero(precioUnitario(l.producto.precio, l.presentacion, l.extras))}</p>
                  </div>
                  <Contador chico min={0} valor={l.cantidad} onMas={() => incrementar(l.clave)} onMenos={() => decrementar(l.clave)} />
                </motion.li>
              ))}
            </AnimatePresence>
          </motion.ul>

          {/* Entrega */}
          <h2 className="mt-7 text-lg font-bold">¿Cómo lo quieres?</h2>
          <div className="mt-3">
            <Segmentado
              id="modo-carrito"
              colorActivo="negro"
              valor={modo}
              onChange={setModo}
              opciones={[
                { valor: 'para_llevar', etiqueta: 'Recoger' },
                { valor: 'domicilio', etiqueta: 'A domicilio' },
              ]}
            />
          </div>

          <AnimatePresence mode="wait" initial={false}>
            {modo === 'para_llevar' ? (
              <motion.div key="recoger" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} className="mt-3 flex items-center gap-3 rounded-3xl bg-white p-4">
                <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-chuys-orange/10 text-chuys-orange">
                  <Store className="size-6" />
                </span>
                <div className="flex-1">
                  <p className="font-bold">{NEGOCIO.sucursal}</p>
                  <p className="text-sm text-ink/55">
                    Listo en {tiempoMax}–{tiempoMax + 5} min · lo antes posible
                  </p>
                </div>
                <Link to="/ubicacion" className="text-sm font-semibold text-chuys-orange-dark">
                  Ver mapa
                </Link>
              </motion.div>
            ) : (
              <motion.div key="domicilio" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} className="mt-3">
                <div className="relative">
                  <MapPin className="pointer-events-none absolute left-4 top-4 size-5 text-ink/40" />
                  <textarea
                    value={direccion}
                    onChange={(e) => setDireccion(e.target.value)}
                    rows={2}
                    className={clsx('input resize-none pl-12', errorDireccion && 'border-chuys-red')}
                    placeholder="Calle, número, colonia y referencias"
                  />
                </div>
                {errorDireccion && <p className="mt-1.5 pl-1 text-xs font-medium text-chuys-red">{errorDireccion}</p>}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Pago */}
          <h2 className="mt-7 text-lg font-bold">Pago</h2>
          <div className="mt-3 grid grid-cols-3 gap-2.5">
            {metodos.map(({ valor, etiqueta, Icono }) => (
              <button
                key={valor}
                type="button"
                onClick={() => setMetodo(valor)}
                className={clsx(
                  'flex flex-col items-center gap-1.5 rounded-2xl border-2 bg-white py-4 text-sm font-semibold transition active:scale-95',
                  metodo === valor ? 'border-ink' : 'border-transparent text-ink/60',
                )}
              >
                <Icono className="size-5" />
                {etiqueta}
              </button>
            ))}
          </div>

          <input value={notas} onChange={(e) => setNotas(e.target.value.slice(0, 255))} className="input mt-4" placeholder="Notas para todo el pedido (opcional)" />

          {/* Puntos */}
          <div className="mt-5 flex items-center gap-3 rounded-3xl bg-ink p-4 text-white">
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-chuys-yellow text-ink">
              <Star className="size-5 fill-current" />
            </span>
            <p className="text-sm">
              Con este pedido sumas <b className="text-chuys-yellow">{puntosGanados} puntos Chuys</b>.
              {user?.cliente && faltan > 0 && <> Te faltan {faltan} para unas papas gratis.</>}
            </p>
          </div>
        </div>
      )}

      {/* Barra de confirmación */}
      {lineas.length > 0 && (
        <div className="pb-safe fixed inset-x-0 bottom-0 z-40 mx-auto max-w-md border-t border-cream-3/60 bg-white/95 px-5 pt-3 backdrop-blur-xl">
          <div className="mb-1 flex justify-between text-sm text-ink/55">
            <span>Subtotal {dinero(subtotal, true)} + IVA {dinero(iva, true)}</span>
            <span>IVA incluido</span>
          </div>
          <Boton tamano="lg" className="w-full justify-between" onClick={confirmar} cargando={crearPedido.isPending}>
            <span>{user ? 'Confirmar pedido' : 'Inicia sesión para pedir'}</span>
            <span>{dinero(total)}</span>
          </Boton>
        </div>
      )}
    </div>
  );
}
