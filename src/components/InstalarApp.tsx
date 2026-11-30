import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Download, Share, SquarePlus, X } from 'lucide-react';
import { Logo } from '@/components/Logo';

const CLAVE_OCULTO = 'chuys-instalar-oculto';

// Evento que Chrome/Edge disparan cuando la app se puede instalar
interface EventoInstalar extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

function yaInstalada(): boolean {
  if (window.matchMedia('(display-mode: standalone)').matches) {
    return true;
  }
  // Safari de iPhone usa esta propiedad propia
  const nav = navigator as Navigator & { standalone?: boolean };
  if (nav.standalone === true) {
    return true;
  }
  return false;
}

function esIphoneSafari(): boolean {
  const ua = navigator.userAgent;
  const esIOS = /iphone|ipad|ipod/i.test(ua);
  const otroNavegador = /crios|fxios|edgios/i.test(ua);
  return esIOS && !otroNavegador;
}

function leerOculto(): boolean {
  try {
    return localStorage.getItem(CLAVE_OCULTO) === '1';
  } catch {
    return false;
  }
}

/**
 * Aviso para instalar la app:
 * - Android / computadora: botón "Instalar" (usa el diálogo del navegador).
 * - iPhone: instrucciones, porque Safari no tiene botón automático.
 */
export function InstalarApp() {
  const [evento, setEvento] = useState<EventoInstalar | null>(null);
  const [visible, setVisible] = useState(false);
  const [modoIphone, setModoIphone] = useState(false);

  useEffect(() => {
    if (yaInstalada() || leerOculto()) {
      return;
    }

    if (esIphoneSafari()) {
      setModoIphone(true);
      const t = window.setTimeout(() => setVisible(true), 2500);
      return () => window.clearTimeout(t);
    }

    function alPoderInstalar(e: Event) {
      e.preventDefault(); // evita el aviso automático; usamos el nuestro
      setEvento(e as EventoInstalar);
      setVisible(true);
    }
    window.addEventListener('beforeinstallprompt', alPoderInstalar);
    return () => window.removeEventListener('beforeinstallprompt', alPoderInstalar);
  }, []);

  function cerrar() {
    setVisible(false);
    try {
      localStorage.setItem(CLAVE_OCULTO, '1');
    } catch {
      // sin almacenamiento disponible: solo se oculta en esta visita
    }
  }

  async function instalar() {
    if (!evento) {
      return;
    }
    await evento.prompt();
    const eleccion = await evento.userChoice;
    if (eleccion.outcome === 'accepted') {
      setVisible(false);
    }
    setEvento(null);
  }

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ y: 120, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 120, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 380, damping: 32 }}
          className="fixed inset-x-0 bottom-24 z-50 mx-auto max-w-md px-4"
        >
          <div className="flex items-start gap-3 rounded-3xl bg-ink p-4 text-white shadow-2xl ring-1 ring-white/10">
            <Logo className="w-12 shrink-0 rounded-xl" />
            <div className="min-w-0 flex-1">
              <p className="font-bold">Instala la app de Los Chuys</p>
              {modoIphone ? (
                <p className="mt-1 text-sm text-white/65">
                  Toca <Share className="inline size-4 align-text-bottom text-sky-400" /> <b>Compartir</b> y luego{' '}
                  <SquarePlus className="inline size-4 align-text-bottom" /> <b>Agregar a inicio</b>.
                </p>
              ) : (
                <p className="mt-1 text-sm text-white/65">Ábrela desde tu pantalla de inicio, más rápido y sin barra del navegador.</p>
              )}
              {!modoIphone && evento && (
                <button
                  type="button"
                  onClick={instalar}
                  className="mt-3 inline-flex items-center gap-2 rounded-xl bg-chuys-orange px-4 py-2 text-sm font-bold transition active:scale-95"
                >
                  <Download className="size-4" /> Instalar
                </button>
              )}
            </div>
            <button type="button" onClick={cerrar} className="rounded-lg p-1 text-white/50 hover:text-white" aria-label="Cerrar">
              <X className="size-5" />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
