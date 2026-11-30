import { AnimatePresence, motion } from 'motion/react';
import { CircleCheck, CircleX, Info } from 'lucide-react';
import clsx from 'clsx';
import { useToasts } from '@/stores/toast';

export function Toaster() {
  const toasts = useToasts((s) => s.toasts);
  const cerrar = useToasts((s) => s.cerrar);

  return (
    <div className="pointer-events-none fixed inset-x-0 top-3 z-[100] flex flex-col items-center gap-2 px-4">
      <AnimatePresence>
        {toasts.map((t) => {
          let Icono = Info;
          let color = 'text-sky-400';
          if (t.tipo === 'exito') {
            Icono = CircleCheck;
            color = 'text-chuys-green';
          } else if (t.tipo === 'error') {
            Icono = CircleX;
            color = 'text-chuys-red';
          }
          return (
            <motion.button
              key={t.id}
              layout
              type="button"
              onClick={() => cerrar(t.id)}
              initial={{ opacity: 0, y: -24, scale: 0.92 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -16, scale: 0.95 }}
              transition={{ type: 'spring', stiffness: 520, damping: 34 }}
              className="pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-2xl bg-ink/95 px-4 py-3 text-left text-white shadow-2xl ring-1 ring-white/10 backdrop-blur"
            >
              <Icono className={clsx('mt-0.5 size-5 shrink-0', color)} />
              <span>
                <span className="block text-sm font-semibold">{t.titulo}</span>
                {t.detalle && <span className="mt-0.5 block text-xs text-white/60">{t.detalle}</span>}
              </span>
            </motion.button>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
