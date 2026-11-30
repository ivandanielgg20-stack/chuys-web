import { useState, type FormEvent, type ReactNode } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Eye, EyeOff, Lock, Mail, MapPin, Phone, UserRound } from 'lucide-react';
import { HamburguesaAnimada } from '@/components/HamburguesaAnimada';
import { Logo } from '@/components/Logo';
import { Boton, Segmentado } from '@/components/ui';
import { api, ApiError } from '@/lib/api';
import { rutaInicial, useAuth } from '@/stores/auth';
import { toast } from '@/stores/toast';
import { primerNombre } from '@/lib/format';

type Modo = 'entrar' | 'registro';

// Cuentas creadas por el UserSeeder (útiles para la demostración)
const cuentasDemo = [
  { etiqueta: 'Cliente', email: 'cliente@chuys.com' },
  { etiqueta: 'Cocina', email: 'cocina@chuys.com' },
  { etiqueta: 'Admin', email: 'admin@chuys.com' },
];

interface CampoProps {
  icono: ReactNode;
  error?: string;
  children: ReactNode;
}

function Campo({ icono, error, children }: CampoProps) {
  return (
    <div>
      <div className="relative">
        <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-white/40">{icono}</span>
        {children}
      </div>
      <AnimatePresence>
        {error && (
          <motion.p
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-1.5 pl-1 text-xs font-medium text-chuys-red"
          >
            {error}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function Login() {
  const [modo, setModo] = useState<Modo>('entrar');
  const [verPassword, setVerPassword] = useState(false);
  const [cargando, setCargando] = useState(false);
  const [errores, setErrores] = useState<Record<string, string[]>>({});

  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('');
  const [telefono, setTelefono] = useState('');
  const [direccion, setDireccion] = useState('');
  const [password, setPassword] = useState('');
  const [confirmacion, setConfirmacion] = useState('');

  const setSesion = useAuth((s) => s.setSesion);
  const navigate = useNavigate();
  const [params] = useSearchParams();

  function error(campo: string): string | undefined {
    if (errores[campo] && errores[campo].length > 0) {
      return errores[campo][0];
    }
    return undefined;
  }

  async function enviar(e: FormEvent) {
    e.preventDefault();
    setErrores({});
    setCargando(true);

    try {
      let sesion;
      if (modo === 'entrar') {
        sesion = await api.login(email.trim(), password);
      } else {
        sesion = await api.registrar({
          name: nombre.trim(),
          email: email.trim(),
          telefono: telefono.trim(),
          direccion: direccion.trim() || undefined,
          password,
          password_confirmation: confirmacion,
        });
      }

      setSesion(sesion.token, sesion.user);
      toast.exito('¡Hola, ' + primerNombre(sesion.user.name) + '!', modo === 'registro' ? 'Tu cuenta quedó lista' : undefined);

      // Regresa a donde iba (ej. el carrito) o a la pantalla de su rol
      const siguiente = params.get('next');
      if (siguiente && sesion.user.rol === 'cliente') {
        navigate(siguiente, { replace: true });
      } else {
        navigate(rutaInicial(sesion.user.rol), { replace: true });
      }
    } catch (err) {
      if (err instanceof ApiError) {
        setErrores(err.errors);
        if (Object.keys(err.errors).length === 0) {
          toast.error(err.message);
        }
      } else {
        toast.error('Ocurrió un error inesperado');
      }
    } finally {
      setCargando(false);
    }
  }

  return (
    <div className="relative min-h-dvh overflow-hidden bg-ink text-white">
      {/* Brillo de la marca con degradados (sin filtro blur: Safari lo dibuja como un recuadro) */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 90% 5%, rgb(240 124 34 / 0.26), transparent 42%), radial-gradient(circle at 5% 100%, rgb(245 200 66 / 0.10), transparent 40%)',
        }}
      />

      <div className="relative mx-auto flex min-h-dvh max-w-md flex-col px-6 pb-10 pt-8">
        <div className="flex items-center justify-between">
          <Logo className="w-20" />
          <Link to="/" className="text-sm font-semibold text-white/60 transition hover:text-white">
            Ver menú
          </Link>
        </div>

        <div className="mt-6 grid place-items-center">
          <HamburguesaAnimada />
        </div>

        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.1 }} className="mt-8">
          <h1 className="text-[2.1rem] font-extrabold leading-[1.05]">
            Todo Los Chuys en <span className="text-chuys-yellow">una sola app.</span>
          </h1>
          <p className="mt-2 text-sm text-white/55">Pide para llevar o a domicilio y sigue tu pedido en vivo.</p>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.25 }} className="mt-6">
          <Segmentado
            id="login"
            oscuro
            valor={modo}
            onChange={(m) => {
              setModo(m);
              setErrores({});
            }}
            opciones={[
              { valor: 'entrar', etiqueta: 'Iniciar sesión' },
              { valor: 'registro', etiqueta: 'Crear cuenta' },
            ]}
          />

          <form onSubmit={enviar} className="mt-5 space-y-3">
            <AnimatePresence initial={false}>
              {modo === 'registro' && (
                <motion.div
                  key="nombre"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="space-y-3 overflow-hidden"
                >
                  <Campo icono={<UserRound className="size-5" />} error={error('name')}>
                    <input className="input-dark pl-12" placeholder="Nombre completo" value={nombre} onChange={(e) => setNombre(e.target.value)} autoComplete="name" />
                  </Campo>
                  <Campo icono={<Phone className="size-5" />} error={error('telefono')}>
                    <input className="input-dark pl-12" placeholder="Teléfono" inputMode="tel" value={telefono} onChange={(e) => setTelefono(e.target.value)} autoComplete="tel" />
                  </Campo>
                  <Campo icono={<MapPin className="size-5" />} error={error('direccion')}>
                    <input className="input-dark pl-12" placeholder="Dirección (opcional)" value={direccion} onChange={(e) => setDireccion(e.target.value)} autoComplete="street-address" />
                  </Campo>
                </motion.div>
              )}
            </AnimatePresence>

            <Campo icono={<Mail className="size-5" />} error={error('email')}>
              <input className="input-dark pl-12" type="email" placeholder="Correo electrónico" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required />
            </Campo>

            <Campo icono={<Lock className="size-5" />} error={error('password')}>
              <input
                className="input-dark pl-12 pr-12"
                type={verPassword ? 'text' : 'password'}
                placeholder="Contraseña"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete={modo === 'entrar' ? 'current-password' : 'new-password'}
                required
              />
              <button
                type="button"
                onClick={() => setVerPassword(!verPassword)}
                className="absolute right-3 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-xl text-white/50 hover:text-white"
                aria-label="Mostrar contraseña"
              >
                {verPassword ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
              </button>
            </Campo>

            <AnimatePresence initial={false}>
              {modo === 'registro' && (
                <motion.div key="confirmar" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                  <Campo icono={<Lock className="size-5" />}>
                    <input className="input-dark pl-12" type={verPassword ? 'text' : 'password'} placeholder="Confirmar contraseña" value={confirmacion} onChange={(e) => setConfirmacion(e.target.value)} autoComplete="new-password" />
                  </Campo>
                </motion.div>
              )}
            </AnimatePresence>

            <Boton type="submit" tamano="lg" cargando={cargando} className="mt-2 w-full">
              {modo === 'entrar' ? 'Entrar' : 'Crear mi cuenta'}
              <ArrowRight className="size-5" />
            </Boton>
          </form>

          {modo === 'entrar' && (
            <div className="mt-6">
              <p className="mb-2 text-center text-xs text-white/40">Cuentas de demostración · contraseña Chuys2026!</p>
              <div className="flex justify-center gap-2">
                {cuentasDemo.map((c) => (
                  <button
                    key={c.email}
                    type="button"
                    onClick={() => {
                      setEmail(c.email);
                      setPassword('Chuys2026!');
                    }}
                    className="rounded-full border border-white/10 px-3 py-1.5 text-xs font-semibold text-white/70 transition hover:border-chuys-yellow hover:text-chuys-yellow"
                  >
                    {c.etiqueta}
                  </button>
                ))}
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
