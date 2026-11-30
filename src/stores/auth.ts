import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Rol, Usuario } from '@/lib/types';

interface AuthState {
  token: string | null;
  user: Usuario | null;
  setSesion: (token: string, user: Usuario) => void;
  setUser: (user: Usuario) => void;
  cerrarSesion: () => void;
}

// Guarda token y usuario en localStorage para no perder la sesión al recargar
export const useAuth = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      user: null,
      setSesion: (token, user) => set({ token, user }),
      setUser: (user) => set({ user }),
      cerrarSesion: () => set({ token: null, user: null }),
    }),
    { name: 'chuys-auth' },
  ),
);

export function esStaff(rol: Rol | undefined): boolean {
  if (rol === 'admin') {
    return true;
  }
  if (rol === 'cocina') {
    return true;
  }
  return false;
}

// Pantalla de inicio según el rol del usuario
export function rutaInicial(rol: Rol): string {
  switch (rol) {
    case 'admin':
    case 'cocina':
      return '/cocina';
    default:
      return '/';
  }
}
