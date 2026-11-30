import { create } from 'zustand';

export type TipoToast = 'exito' | 'error' | 'info';

export interface Toast {
  id: number;
  tipo: TipoToast;
  titulo: string;
  detalle?: string;
}

interface ToastState {
  toasts: Toast[];
  mostrar: (tipo: TipoToast, titulo: string, detalle?: string) => void;
  cerrar: (id: number) => void;
}

let siguienteId = 1;

export const useToasts = create<ToastState>()((set, get) => ({
  toasts: [],
  mostrar: (tipo, titulo, detalle) => {
    const id = siguienteId++;
    set({ toasts: [...get().toasts, { id, tipo, titulo, detalle }] });
    window.setTimeout(() => get().cerrar(id), 3200);
  },
  cerrar: (id) => set({ toasts: get().toasts.filter((t) => t.id !== id) }),
}));

// Atajo para usarlo fuera de componentes
export const toast = {
  exito: (titulo: string, detalle?: string) => useToasts.getState().mostrar('exito', titulo, detalle),
  error: (titulo: string, detalle?: string) => useToasts.getState().mostrar('error', titulo, detalle),
  info: (titulo: string, detalle?: string) => useToasts.getState().mostrar('info', titulo, detalle),
};
