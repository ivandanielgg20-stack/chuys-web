import { motion } from 'motion/react';
import clsx from 'clsx';
import { AtSign, Clock, MessageCircle, Navigation, Navigation2, Phone } from 'lucide-react';
import { Logo } from '@/components/Logo';
import { NEGOCIO } from '@/config';
import { estaAbierto } from '@/lib/format';

const urlMaps = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(NEGOCIO.busquedaMaps);
const urlWaze = 'https://waze.com/ul?q=' + encodeURIComponent(NEGOCIO.busquedaMaps);

interface Accion {
  etiqueta: string;
  Icono: typeof Phone;
  href: string | null;
}

const acciones: Accion[] = [
  { etiqueta: 'Waze', Icono: Navigation2, href: urlWaze },
  { etiqueta: 'Llamar', Icono: Phone, href: NEGOCIO.telefono ? 'tel:' + NEGOCIO.telefono : null },
  { etiqueta: 'WhatsApp', Icono: MessageCircle, href: NEGOCIO.whatsapp ? 'https://wa.me/52' + NEGOCIO.whatsapp : null },
  { etiqueta: 'Instagram', Icono: AtSign, href: 'https://instagram.com/' + NEGOCIO.instagram },
];

/** Mapa ilustrado (estilo del mockup) con la ruta animada hacia el local */
function MapaIlustrado() {
  return (
    <div className="relative h-[420px] overflow-hidden bg-[#efebe4]">
      <svg viewBox="0 0 400 420" className="absolute inset-0 size-full" preserveAspectRatio="xMidYMid slice">
        {/* manzanas */}
        {[
          [20, 20, 90, 70],
          [130, 20, 110, 70],
          [260, 20, 120, 110],
          [20, 110, 90, 120],
          [130, 110, 110, 50],
          [130, 180, 50, 50],
          [195, 180, 45, 50],
          [260, 150, 120, 80],
          [20, 290, 90, 110],
          [260, 300, 120, 100],
        ].map(([x, y, w, h], i) => (
          <rect key={i} x={x} y={y} width={w} height={h} rx="10" fill="#e3ddd3" />
        ))}
        {/* parques */}
        <rect x="270" y="30" width="100" height="90" rx="12" fill="#cfe5c4" />
        <text x="320" y="80" textAnchor="middle" fontSize="12" fill="#5b7a52" fontFamily="Inter">
          Parque
        </text>
        <rect x="25" y="120" width="80" height="100" rx="12" fill="#d5e9cb" />
        {/* avenida principal */}
        <rect x="0" y="246" width="400" height="30" fill="#f6dcb8" />
        <line x1="0" y1="261" x2="400" y2="261" stroke="#fff" strokeWidth="2" strokeDasharray="12 10" />
        {/* avenida diagonal */}
        <path d="M0 410 L400 290" stroke="#f6dcb8" strokeWidth="26" />
        {/* calles */}
        <rect x="113" y="0" width="12" height="246" fill="#fff" />
        <rect x="243" y="0" width="12" height="246" fill="#fff" />
        <rect x="0" y="95" width="400" height="12" fill="#fff" />
        <text x="290" y="215" fontSize="12" fill="#9a9184" fontStyle="italic" fontFamily="Inter">
          Los Viñedos
        </text>
        {/* ruta */}
        <motion.path
          d="M60 330 L95 330 L95 261 L249 261 L249 150"
          fill="none"
          stroke="#121212"
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray="2 9"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 1.6, ease: 'easeInOut', delay: 0.3 }}
        />
        {/* tu ubicación */}
        <circle cx="60" cy="330" r="16" fill="rgb(59 130 246 / 0.2)">
          <animate attributeName="r" values="10;20;10" dur="2s" repeatCount="indefinite" />
        </circle>
        <circle cx="60" cy="330" r="7" fill="#3b82f6" stroke="#fff" strokeWidth="3" />
      </svg>

      {/* Pin con el logo */}
      <motion.div
        className="absolute left-[62%] top-[18%] -translate-x-1/2"
        initial={{ y: -60, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 260, damping: 12, delay: 0.2 }}
      >
        <div className="mb-1 whitespace-nowrap rounded-lg bg-ink px-2.5 py-1 text-xs font-bold text-white shadow-lg">{NEGOCIO.nombre}</div>
        <div className="mx-auto grid size-16 place-items-center rounded-full bg-chuys-orange p-1 shadow-xl">
          <div className="grid size-full place-items-center overflow-hidden rounded-full bg-ink">
            <Logo className="w-12" />
          </div>
        </div>
        <div className="mx-auto -mt-1 size-3 rotate-45 bg-chuys-orange" />
      </motion.div>
    </div>
  );
}

export default function Ubicacion() {
  const abierto = estaAbierto();

  return (
    <div>
      <MapaIlustrado />

      <motion.section
        initial={{ y: 60, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 260, damping: 28, delay: 0.15 }}
        className="relative -mt-10 rounded-t-[2rem] bg-cream px-5 pt-3"
      >
        <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-cream-3" />
        <div className="flex items-start justify-between gap-3">
          <h1 className="text-[1.65rem] font-extrabold leading-tight">{NEGOCIO.nombre}</h1>
          <span className={clsx('mt-1 shrink-0 rounded-lg px-2.5 py-1 text-xs font-bold', abierto ? 'bg-chuys-green/15 text-green-700' : 'bg-chuys-red/10 text-chuys-red')}>
            {abierto ? 'Abierto' : 'Cerrado'}
          </span>
        </div>
        <p className="mt-1 text-ink/55">{NEGOCIO.direccion}</p>

        <div className="mt-3 flex flex-wrap gap-2">
          {['Para llevar', 'A domicilio', 'Comer aquí'].map((t) => (
            <span key={t} className="rounded-lg bg-cream-2 px-3 py-1.5 text-xs font-semibold text-ink/70">
              {t}
            </span>
          ))}
        </div>

        <a href={urlMaps} target="_blank" rel="noreferrer" className="mt-5 flex h-14 items-center justify-center gap-2 rounded-2xl bg-chuys-orange font-bold text-white shadow-[0_8px_24px_-8px_rgb(240_124_34/0.7)] transition active:scale-[0.98]">
          <Navigation className="size-5" /> Cómo llegar con Google Maps
        </a>

        <div className="mt-3 grid grid-cols-4 gap-2.5">
          {acciones.map(({ etiqueta, Icono, href }) => (
            <a
              key={etiqueta}
              href={href ?? undefined}
              target="_blank"
              rel="noreferrer"
              aria-disabled={href === null}
              title={href === null ? 'Configura el dato en src/config.ts' : etiqueta}
              className={clsx('flex flex-col items-center gap-1.5 rounded-2xl bg-white py-4 text-xs font-semibold transition active:scale-95', href === null && 'pointer-events-none opacity-40')}
            >
              <Icono className="size-5" />
              {etiqueta}
            </a>
          ))}
        </div>

        <div className="mt-3 flex items-center gap-3 rounded-2xl bg-white p-4">
          <Clock className="size-5 text-ink/60" />
          <p className="flex-1 text-sm">
            <b>Todos los días</b> 1:00 pm – 11:00 pm
          </p>
        </div>
        <div className="h-4" />
      </motion.section>
    </div>
  );
}
