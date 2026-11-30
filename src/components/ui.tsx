import { type ButtonHTMLAttributes, type ReactNode } from 'react';
import { motion } from 'motion/react';
import clsx from 'clsx';
import { Loader2, Minus, Plus } from 'lucide-react';

// ============================================================
//  Botón con variantes de la marca
// ============================================================
type Variante = 'naranja' | 'negro' | 'amarillo' | 'verde' | 'claro' | 'fantasma' | 'peligro';

interface BotonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variante?: Variante;
  cargando?: boolean;
  tamano?: 'sm' | 'md' | 'lg';
}

const estilosVariante: Record<Variante, string> = {
  naranja: 'bg-chuys-orange text-white shadow-[0_8px_24px_-8px_rgb(240_124_34/0.7)] hover:bg-chuys-orange-dark',
  negro: 'bg-ink text-white hover:bg-ink-3',
  amarillo: 'bg-chuys-yellow text-ink hover:brightness-95',
  verde: 'bg-chuys-green text-ink hover:brightness-95',
  claro: 'bg-white text-ink border border-cream-3 hover:bg-cream',
  fantasma: 'bg-transparent text-ink hover:bg-ink/5',
  peligro: 'bg-chuys-red text-white hover:brightness-95',
};

const estilosTamano = {
  sm: 'h-9 px-3.5 text-sm rounded-xl',
  md: 'h-12 px-5 text-[15px] rounded-2xl',
  lg: 'h-14 px-6 text-base rounded-2xl',
};

export function Boton({ variante = 'naranja', tamano = 'md', cargando = false, className, children, disabled, ...props }: BotonProps) {
  return (
    <button
      {...props}
      disabled={disabled || cargando}
      className={clsx(
        'inline-flex items-center justify-center gap-2 font-semibold transition active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50',
        estilosVariante[variante],
        estilosTamano[tamano],
        className,
      )}
    >
      {cargando ? <Loader2 className="size-5 animate-spin" /> : children}
    </button>
  );
}

// ============================================================
//  Control segmentado con indicador deslizante (Para llevar / A domicilio)
// ============================================================
interface Opcion<T extends string> {
  valor: T;
  etiqueta: ReactNode;
}

interface SegmentadoProps<T extends string> {
  id: string; // único por pantalla, para la animación compartida
  opciones: Opcion<T>[];
  valor: T;
  onChange: (valor: T) => void;
  oscuro?: boolean;
  colorActivo?: 'naranja' | 'negro' | 'amarillo';
}

export function Segmentado<T extends string>({ id, opciones, valor, onChange, oscuro = false, colorActivo = 'naranja' }: SegmentadoProps<T>) {
  let claseActivo = 'bg-chuys-orange';
  if (colorActivo === 'negro') {
    claseActivo = 'bg-ink';
  } else if (colorActivo === 'amarillo') {
    claseActivo = 'bg-chuys-yellow';
  }

  return (
    <div className={clsx('relative flex rounded-2xl p-1', oscuro ? 'bg-white/8' : 'bg-cream-2')}>
      {opciones.map((op) => {
        const activo = op.valor === valor;
        let colorTexto = oscuro ? 'text-white/70' : 'text-ink/60';
        if (activo) {
          colorTexto = colorActivo === 'amarillo' ? 'text-ink' : 'text-white';
        }
        return (
          <button
            key={op.valor}
            type="button"
            onClick={() => onChange(op.valor)}
            className={clsx('relative flex-1 rounded-xl py-3 text-sm font-semibold transition-colors', colorTexto)}
          >
            {activo && (
              <motion.span
                layoutId={'seg-' + id}
                className={clsx('absolute inset-0 rounded-xl', claseActivo)}
                transition={{ type: 'spring', stiffness: 500, damping: 38 }}
              />
            )}
            <span className="relative z-10">{op.etiqueta}</span>
          </button>
        );
      })}
    </div>
  );
}

// ============================================================
//  Contador − 1 +
// ============================================================
interface ContadorProps {
  valor: number;
  onMas: () => void;
  onMenos: () => void;
  min?: number;
  max?: number;
  chico?: boolean;
}

export function Contador({ valor, onMas, onMenos, min = 1, max = 20, chico = false }: ContadorProps) {
  return (
    <div className={clsx('flex items-center rounded-2xl bg-cream-2', chico ? 'gap-1 p-1' : 'gap-2 p-1.5')}>
      <button
        type="button"
        aria-label="Quitar uno"
        onClick={onMenos}
        disabled={valor <= min && min > 0}
        className={clsx('grid place-items-center rounded-xl transition hover:bg-white active:scale-90 disabled:opacity-30', chico ? 'size-8' : 'size-11')}
      >
        <Minus className={chico ? 'size-4' : 'size-5'} strokeWidth={2.5} />
      </button>
      <span className={clsx('relative w-6 overflow-hidden text-center font-bold tabular-nums', chico ? 'text-sm' : 'text-lg')}>
        <motion.span
          key={valor}
          initial={{ y: -14, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 600, damping: 30 }}
          className="inline-block"
        >
          {valor}
        </motion.span>
      </span>
      <button
        type="button"
        aria-label="Agregar uno"
        onClick={onMas}
        disabled={valor >= max}
        className={clsx('grid place-items-center rounded-xl transition hover:bg-white active:scale-90 disabled:opacity-30', chico ? 'size-8' : 'size-11')}
      >
        <Plus className={chico ? 'size-4' : 'size-5'} strokeWidth={2.5} />
      </button>
    </div>
  );
}

// ============================================================
//  Estados vacíos, carga y errores
// ============================================================
export function Esqueleto({ className, oscuro = false }: { className?: string; oscuro?: boolean }) {
  return <div className={clsx(oscuro ? 'skeleton-dark' : 'skeleton', 'rounded-2xl', className)} />;
}

interface VacioProps {
  icono: ReactNode;
  titulo: string;
  texto?: string;
  accion?: ReactNode;
  oscuro?: boolean;
}

export function Vacio({ icono, titulo, texto, accion, oscuro = false }: VacioProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center px-8 py-14 text-center"
    >
      <div className={clsx('mb-4 grid size-16 place-items-center rounded-3xl', oscuro ? 'bg-white/8 text-chuys-yellow' : 'bg-chuys-orange/10 text-chuys-orange')}>
        {icono}
      </div>
      <h3 className={clsx('text-xl font-bold', oscuro && 'text-white')}>{titulo}</h3>
      {texto && <p className={clsx('mt-1.5 max-w-xs text-sm', oscuro ? 'text-white/55' : 'text-ink/55')}>{texto}</p>}
      {accion && <div className="mt-6">{accion}</div>}
    </motion.div>
  );
}

export function Insignia({ children, className }: { children: ReactNode; className?: string }) {
  return <span className={clsx('inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-bold', className)}>{children}</span>;
}
