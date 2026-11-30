import { Suspense } from 'react';
import { NavLink, useNavigate, useOutlet } from 'react-router';
import { motion } from 'motion/react';
import clsx from 'clsx';
import { BookOpen, CreditCard, Flame, LogOut, Package, Calculator, TrendingUp } from 'lucide-react';
import { Logo } from '@/components/Logo';
import { CargandoPantalla } from '@/components/CargandoPantalla';
import { useAuth } from '@/stores/auth';
import { api } from '@/lib/api';
import { useQueryClient } from '@tanstack/react-query';

const secciones = [
  { a: '/cocina', etiqueta: 'Cocina', Icono: Flame, soloAdmin: false },
  { a: '/admin/menu', etiqueta: 'Menú', Icono: BookOpen, soloAdmin: true },
];

// Módulos del mockup que llegan en la siguiente versión
const proximamente = [
  { etiqueta: 'Venta', Icono: CreditCard },
  { etiqueta: 'Ventas', Icono: TrendingUp },
  { etiqueta: 'Inventario', Icono: Package },
  { etiqueta: 'Costos', Icono: Calculator },
];

function iniciales(nombre: string): string {
  const partes = nombre.trim().split(' ');
  let resultado = '';
  for (let i = 0; i < partes.length && i < 2; i++) {
    resultado += partes[i].charAt(0).toUpperCase();
  }
  return resultado;
}

/** Contenedor de las pantallas de personal (iPad): barra lateral oscura */
export function LayoutStaff() {
  const outlet = useOutlet();
  const user = useAuth((s) => s.user);
  const cerrarSesion = useAuth((s) => s.cerrarSesion);
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  async function salir() {
    try {
      await api.logout();
    } catch {
      // aunque falle la API, se cierra la sesión local
    }
    cerrarSesion();
    queryClient.clear();
    navigate('/login', { replace: true });
  }

  return (
    <div className="flex min-h-dvh bg-cream">
      <aside className="sticky top-0 flex h-dvh w-[88px] shrink-0 flex-col items-center bg-ink py-5">
        <Logo className="mb-6 w-14" />
        <nav className="flex flex-1 flex-col gap-2">
          {secciones.map(({ a, etiqueta, Icono, soloAdmin }) => {
            if (soloAdmin && user?.rol !== 'admin') {
              return null;
            }
            return (
              <NavLink key={a} to={a} className="relative flex w-[72px] flex-col items-center gap-1 rounded-2xl py-3">
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <motion.span
                        layoutId="staff-activo"
                        className="absolute inset-0 rounded-2xl bg-chuys-orange"
                        transition={{ type: 'spring', stiffness: 500, damping: 36 }}
                      />
                    )}
                    <Icono className={clsx('relative size-6', isActive ? 'text-white' : 'text-white/60')} />
                    <span className={clsx('relative text-[11px] font-semibold', isActive ? 'text-white' : 'text-white/60')}>{etiqueta}</span>
                  </>
                )}
              </NavLink>
            );
          })}
          <div className="my-2 h-px bg-white/10" />
          {proximamente.map(({ etiqueta, Icono }) => (
            <div key={etiqueta} title="Próximamente" className="flex w-[72px] cursor-not-allowed flex-col items-center gap-1 py-2.5 opacity-30">
              <Icono className="size-5 text-white" />
              <span className="text-[10px] font-semibold text-white">{etiqueta}</span>
            </div>
          ))}
        </nav>
        <div className="flex flex-col items-center gap-3">
          <div title={user?.name} className="grid size-11 place-items-center rounded-full bg-ink-3 text-sm font-bold text-white ring-1 ring-white/15">
            {user ? iniciales(user.name) : '?'}
          </div>
          <button type="button" onClick={salir} title="Cerrar sesión" className="grid size-10 place-items-center rounded-xl text-white/50 transition hover:bg-white/10 hover:text-white">
            <LogOut className="size-5" />
          </button>
        </div>
      </aside>
      <main className="min-w-0 flex-1">
        <Suspense fallback={<CargandoPantalla oscuro />}>{outlet}</Suspense>
      </main>
    </div>
  );
}
