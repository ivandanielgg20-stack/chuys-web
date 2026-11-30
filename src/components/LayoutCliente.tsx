import { Suspense } from 'react';
import { useLocation, useOutlet } from 'react-router';
import { AnimatePresence, motion } from 'motion/react';
import { BarraInferior } from '@/components/BarraInferior';
import { CargandoPantalla } from '@/components/CargandoPantalla';
import { InstalarApp } from '@/components/InstalarApp';
import { useYo } from '@/hooks/queries';

// Pantallas que tienen su propia barra de acción abajo y ocultan la navegación
function ocultaBarra(ruta: string): boolean {
  if (ruta.startsWith('/producto/')) {
    return true;
  }
  if (ruta === '/carrito') {
    return true;
  }
  return false;
}

/**
 * Contenedor de la app de clientes: columna tipo celular centrada,
 * transición entre pantallas y barra de navegación inferior.
 */
export function LayoutCliente() {
  const location = useLocation();
  const outlet = useOutlet();
  useYo(); // mantiene actualizados los puntos y datos del cliente

  const mostrarBarra = !ocultaBarra(location.pathname);

  return (
    <div className="min-h-dvh bg-ink">
      <div className="relative mx-auto min-h-dvh max-w-md overflow-x-clip bg-cream shadow-2xl">
        <AnimatePresence mode="wait" initial={false}>
          <motion.main
            key={location.pathname}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className={mostrarBarra ? 'pb-28' : ''}
          >
            <Suspense fallback={<CargandoPantalla />}>{outlet}</Suspense>
          </motion.main>
        </AnimatePresence>
        {mostrarBarra && <BarraInferior />}
        {mostrarBarra && <InstalarApp />}
      </div>
    </div>
  );
}
