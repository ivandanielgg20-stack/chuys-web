import { motion } from 'motion/react';

/**
 * Hamburguesa que se arma capa por capa (pan, carne, queso, jitomate,
 * lechuga y pan) para la pantalla de inicio de sesión. Hecha solo con CSS.
 */

const semillas = [
  { left: '22%', top: '34%', rot: -20 },
  { left: '36%', top: '20%', rot: 15 },
  { left: '52%', top: '30%', rot: -8 },
  { left: '66%', top: '18%', rot: 25 },
  { left: '74%', top: '42%', rot: -15 },
  { left: '44%', top: '50%', rot: 10 },
  { left: '28%', top: '58%', rot: 30 },
  { left: '60%', top: '58%', rot: -25 },
];

function PanSuperior() {
  return (
    <div className="relative h-[72px] w-48 rounded-t-[999px] rounded-b-xl bg-gradient-to-b from-[#f2b45e] to-[#c97a2b] shadow-[inset_0_-6px_0_rgb(0_0_0/0.12)]">
      {semillas.map((s, i) => (
        <span
          key={i}
          className="absolute h-1.5 w-3 rounded-full bg-[#fff4d6]"
          style={{ left: s.left, top: s.top, transform: 'rotate(' + s.rot + 'deg)' }}
        />
      ))}
    </div>
  );
}

function Lechuga() {
  return (
    <div
      className="h-4 w-52 bg-[#5fbf3a]"
      style={{ clipPath: 'polygon(0 40%,5% 0,10% 45%,16% 5%,22% 50%,28% 0,34% 45%,40% 5%,46% 50%,52% 0,58% 45%,64% 5%,70% 50%,76% 0,82% 45%,88% 5%,94% 50%,100% 15%,100% 100%,0 100%)' }}
    />
  );
}

function Jitomate() {
  return <div className="h-3.5 w-[11.5rem] rounded-full bg-chuys-red shadow-[inset_0_-3px_0_rgb(0_0_0/0.15)]" />;
}

function Queso() {
  return (
    <div
      className="h-6 w-[12.75rem] bg-chuys-yellow"
      style={{ clipPath: 'polygon(0 0,100% 0,100% 40%,92% 40%,86% 95%,80% 40%,58% 40%,50% 100%,42% 40%,22% 40%,16% 85%,10% 40%,0 40%)' }}
    />
  );
}

function Carne() {
  return (
    <div className="relative h-8 w-[12.5rem] rounded-2xl bg-gradient-to-b from-[#6b3a1e] to-[#3f2010] shadow-[inset_0_-4px_0_rgb(0_0_0/0.25)]">
      <span className="absolute left-[18%] top-2 h-1 w-5 rounded-full bg-[#8a5030]" />
      <span className="absolute left-[55%] top-3 h-1 w-6 rounded-full bg-[#8a5030]" />
      <span className="absolute left-[38%] top-5 h-1 w-4 rounded-full bg-[#2c160a]" />
    </div>
  );
}

function PanInferior() {
  return <div className="h-8 w-48 rounded-b-3xl rounded-t-lg bg-gradient-to-b from-[#e9a24c] to-[#b9691f] shadow-[inset_0_4px_0_rgb(0_0_0/0.08)]" />;
}

// De arriba hacia abajo; se dejan caer de abajo hacia arriba
const capas = [PanSuperior, Lechuga, Jitomate, Queso, Carne, PanInferior];

export function HamburguesaAnimada() {
  const total = capas.length;

  return (
    <motion.div
      className="flex flex-col items-center"
      animate={{ y: [0, -6, 0] }}
      transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut', delay: 1.8 }}
    >
      {capas.map((Capa, i) => {
        const ordenCaida = total - 1 - i; // el pan de abajo cae primero
        return (
          <motion.div
            key={i}
            className="-mt-1.5 first:mt-0"
            initial={{ y: -320, opacity: 0, rotate: i % 2 === 0 ? -6 : 6 }}
            animate={{ y: 0, opacity: 1, rotate: 0 }}
            transition={{ type: 'spring', stiffness: 260, damping: 16, delay: 0.15 + ordenCaida * 0.16 }}
          >
            <Capa />
          </motion.div>
        );
      })}
      {/* sombra */}
      <motion.div
        className="mt-3 h-4 w-44"
        style={{ background: 'radial-gradient(ellipse at center, rgb(0 0 0 / 0.5), transparent 70%)' }}
        initial={{ scaleX: 0.4, opacity: 0 }}
        animate={{ scaleX: 1, opacity: 1 }}
        transition={{ delay: 0.2, duration: 0.6 }}
      />
    </motion.div>
  );
}
