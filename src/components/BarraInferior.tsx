import { NavLink } from 'react-router';
import { motion } from 'motion/react';
import clsx from 'clsx';
import { House, MapPin, ReceiptText, ShoppingBag, UtensilsCrossed } from 'lucide-react';
import { totalArticulos, useCart } from '@/stores/cart';

const items = [
  { a: '/', etiqueta: 'Inicio', Icono: House },
  { a: '/menu', etiqueta: 'Menú', Icono: UtensilsCrossed },
  { a: '/carrito', etiqueta: 'Carrito', Icono: ShoppingBag },
  { a: '/pedidos', etiqueta: 'Pedidos', Icono: ReceiptText },
  { a: '/ubicacion', etiqueta: 'Ubicación', Icono: MapPin },
];

export function BarraInferior() {
  const lineas = useCart((s) => s.lineas);
  const cantidad = totalArticulos(lineas);

  return (
    <nav className="pb-safe fixed inset-x-0 bottom-0 z-40 mx-auto max-w-md border-t border-cream-3/70 bg-white/90 px-2 pt-2 backdrop-blur-xl">
      <ul className="flex">
        {items.map(({ a, etiqueta, Icono }) => (
          <li key={a} className="flex-1">
            <NavLink to={a} end={a === '/'} className="flex flex-col items-center gap-1 py-1">
              {({ isActive }) => (
                <>
                  <span className="relative grid h-9 w-14 place-items-center">
                    {isActive && (
                      <motion.span
                        layoutId="nav-activo"
                        className="absolute inset-0 rounded-full bg-ink"
                        transition={{ type: 'spring', stiffness: 520, damping: 36 }}
                      />
                    )}
                    <Icono
                      className={clsx('relative size-[22px] transition-colors', isActive ? 'text-chuys-yellow' : 'text-ink/45')}
                      strokeWidth={isActive ? 2.4 : 2}
                    />
                    {a === '/carrito' && cantidad > 0 && (
                      <motion.span
                        key={cantidad}
                        initial={{ scale: 0.4 }}
                        animate={{ scale: 1 }}
                        transition={{ type: 'spring', stiffness: 700, damping: 18 }}
                        className="absolute -right-0.5 -top-1 grid min-w-5 place-items-center rounded-full bg-chuys-orange px-1 text-[11px] font-bold text-white ring-2 ring-white"
                      >
                        {cantidad}
                      </motion.span>
                    )}
                  </span>
                  <span className={clsx('text-[11px]', isActive ? 'font-bold text-ink' : 'font-medium text-ink/50')}>{etiqueta}</span>
                </>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
