import { Link, useNavigate } from 'react-router';
import { motion } from 'motion/react';
import { useQueryClient } from '@tanstack/react-query';
import { ChefHat, LogOut, Mail, MapPin, Phone, Star } from 'lucide-react';
import { Boton } from '@/components/ui';
import { api } from '@/lib/api';
import { META_PUNTOS } from '@/config';
import { esStaff, useAuth } from '@/stores/auth';
import { toast } from '@/stores/toast';

export default function Cuenta() {
  const user = useAuth((s) => s.user);
  const cerrarSesion = useAuth((s) => s.cerrarSesion);
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  if (!user) {
    return null;
  }

  let puntos = 0;
  if (user.cliente) {
    puntos = user.cliente.puntos;
  }
  const progreso = (puntos % META_PUNTOS) / META_PUNTOS;
  const recompensas = Math.floor(puntos / META_PUNTOS);

  async function salir() {
    try {
      await api.logout();
    } catch {
      // si el token ya no sirve, igual se cierra la sesión local
    }
    cerrarSesion();
    queryClient.clear();
    toast.info('Sesión cerrada');
    navigate('/', { replace: true });
  }

  return (
    <div className="px-5 pt-6">
      <h1 className="text-3xl font-extrabold">Mi cuenta</h1>

      <div className="mt-5 rounded-3xl bg-white p-5">
        <div className="flex items-center gap-4">
          <div className="grid size-14 place-items-center rounded-2xl bg-chuys-orange font-display text-2xl font-extrabold text-white">
            {user.name.charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0">
            <p className="truncate text-lg font-bold">{user.name}</p>
            <p className="text-sm capitalize text-ink/50">{user.rol}</p>
          </div>
        </div>
        <ul className="mt-5 space-y-3 text-sm">
          <li className="flex items-center gap-3 text-ink/70">
            <Mail className="size-4" /> {user.email}
          </li>
          {user.cliente && (
            <>
              <li className="flex items-center gap-3 text-ink/70">
                <Phone className="size-4" /> {user.cliente.telefono}
              </li>
              <li className="flex items-center gap-3 text-ink/70">
                <MapPin className="size-4" /> {user.cliente.direccion ?? 'Sin dirección guardada'}
              </li>
            </>
          )}
        </ul>
      </div>

      {user.cliente && (
        <div className="mt-4 rounded-3xl bg-ink p-5 text-white">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 font-bold">
              <Star className="size-5 fill-chuys-yellow text-chuys-yellow" /> Puntos Chuys
            </span>
            <span className="font-display text-3xl font-extrabold text-chuys-yellow">{puntos}</span>
          </div>
          <div className="mt-4 h-3 overflow-hidden rounded-full bg-white/10">
            <motion.div className="h-full rounded-full bg-chuys-yellow" initial={{ width: 0 }} animate={{ width: progreso * 100 + '%' }} transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }} />
          </div>
          <p className="mt-2 text-xs text-white/55">
            {META_PUNTOS - (puntos % META_PUNTOS)} puntos para unas papas gratis
            {recompensas > 0 && ' · tienes ' + recompensas + ' recompensa(s) disponible(s)'}
          </p>
        </div>
      )}

      {esStaff(user.rol) && (
        <Link to="/cocina" className="mt-4 block">
          <Boton variante="amarillo" className="w-full">
            <ChefHat className="size-5" /> Ir a la pantalla de cocina
          </Boton>
        </Link>
      )}

      <Boton variante="claro" className="mt-4 w-full" onClick={salir}>
        <LogOut className="size-5" /> Cerrar sesión
      </Boton>
    </div>
  );
}
