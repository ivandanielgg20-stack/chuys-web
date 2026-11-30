import { motion } from 'motion/react';
import { Logo } from '@/components/Logo';

export function CargandoPantalla({ oscuro = false }: { oscuro?: boolean }) {
  return (
    <div className={oscuro ? 'grid min-h-dvh place-items-center bg-ink' : 'grid min-h-[70dvh] place-items-center'}>
      <motion.div
        animate={{ scale: [1, 1.08, 1], rotate: [0, -4, 4, 0] }}
        transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut' }}
      >
        <Logo className="w-24 rounded-3xl" />
      </motion.div>
    </div>
  );
}
