import type { ReactNode } from 'react';
import { motion } from 'motion/react';

interface Props {
  progreso: number; // 0 a 1
  tamano?: number;
  grosor?: number;
  children?: ReactNode;
}

/** Anillo naranja del seguimiento ("8 min aprox.") */
export function AnilloProgreso({ progreso, tamano = 176, grosor = 14, children }: Props) {
  const radio = (tamano - grosor) / 2;
  const circunferencia = 2 * Math.PI * radio;
  let p = progreso;
  if (p < 0) {
    p = 0;
  } else if (p > 1) {
    p = 1;
  }

  return (
    <div className="relative" style={{ width: tamano, height: tamano }}>
      <svg width={tamano} height={tamano} className="-rotate-90">
        <circle cx={tamano / 2} cy={tamano / 2} r={radio} fill="none" stroke="rgb(255 255 255 / 0.1)" strokeWidth={grosor} />
        <motion.circle
          cx={tamano / 2}
          cy={tamano / 2}
          r={radio}
          fill="none"
          stroke="var(--color-chuys-orange)"
          strokeWidth={grosor}
          strokeLinecap="round"
          strokeDasharray={circunferencia}
          initial={{ strokeDashoffset: circunferencia }}
          animate={{ strokeDashoffset: circunferencia * (1 - p) }}
          transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">{children}</div>
    </div>
  );
}
