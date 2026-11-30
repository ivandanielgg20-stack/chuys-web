import { useMemo, type ReactNode } from 'react';
import { Link, useSearchParams } from 'react-router';
import { AnimatePresence, LayoutGroup, motion } from 'motion/react';
import clsx from 'clsx';
import { Clock, Plus, Search, SearchX, X } from 'lucide-react';
import { ProductoImagen } from '@/components/ProductoImagen';
import { Esqueleto, Vacio } from '@/components/ui';
import { useCategorias, useProductos } from '@/hooks/queries';
import { dinero } from '@/lib/format';
import { useCart } from '@/stores/cart';
import { toast } from '@/stores/toast';
import type { Producto } from '@/lib/types';

// Quita acentos para que "jalapena" encuentre "Jalapeña"
function normalizar(texto: string): string {
  return texto.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
}

export default function Menu() {
  const [params, setParams] = useSearchParams();
  const q = params.get('q') ?? '';
  const catParam = params.get('cat');
  const categoriaId = catParam ? Number(catParam) : null;

  const { data: productos, isLoading } = useProductos();
  const { data: categorias } = useCategorias();
  const agregar = useCart((s) => s.agregar);

  function actualizarParam(clave: string, valor: string | null) {
    const nuevos = new URLSearchParams(params);
    if (valor === null || valor === '') {
      nuevos.delete(clave);
    } else {
      nuevos.set(clave, valor);
    }
    setParams(nuevos, { replace: true });
  }

  // Filtra por categoría y texto, y agrupa por categoría respetando su orden
  const grupos = useMemo(() => {
    if (!productos || !categorias) {
      return [];
    }
    const texto = normalizar(q.trim());
    const resultado: { id: number; nombre: string; productos: Producto[] }[] = [];

    for (const c of categorias) {
      if (categoriaId !== null && c.id !== categoriaId) {
        continue;
      }
      const lista: Producto[] = [];
      for (const p of productos) {
        if (p.categoria_id !== c.id) {
          continue;
        }
        if (texto !== '') {
          const enNombre = normalizar(p.nombre).includes(texto);
          const enDescripcion = normalizar(p.descripcion ?? '').includes(texto);
          if (!enNombre && !enDescripcion) {
            continue;
          }
        }
        lista.push(p);
      }
      if (lista.length > 0) {
        resultado.push({ id: c.id, nombre: c.nombre, productos: lista });
      }
    }
    return resultado;
  }, [productos, categorias, categoriaId, q]);

  function agregarRapido(p: Producto) {
    agregar({ producto: p, cantidad: 1, presentacion: 'sola', extras: [], notas: '' });
    toast.exito(p.nombre + ' agregado');
  }

  return (
    <div>
      {/* Encabezado fijo con buscador y categorías */}
      <div className="sticky top-0 z-30 bg-cream/90 px-5 pb-3 pt-6 backdrop-blur-xl">
        <h1 className="text-3xl font-extrabold">Menú</h1>
        <div className="relative mt-4">
          <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-ink/40" />
          <input value={q} onChange={(e) => actualizarParam('q', e.target.value)} className="input pl-12 pr-11" placeholder="Busca en el menú" />
          {q !== '' && (
            <button type="button" onClick={() => actualizarParam('q', null)} className="absolute right-3 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-full bg-cream-2" aria-label="Limpiar búsqueda">
              <X className="size-4" />
            </button>
          )}
        </div>

        <LayoutGroup id="chips-menu">
          <div className="no-scrollbar -mx-5 mt-3 flex gap-2 overflow-x-auto px-5">
            <Chip activo={categoriaId === null} onClick={() => actualizarParam('cat', null)}>
              Todo
            </Chip>
            {categorias?.map((c) => (
              <Chip key={c.id} activo={categoriaId === c.id} onClick={() => actualizarParam('cat', String(c.id))}>
                {c.nombre}
              </Chip>
            ))}
          </div>
        </LayoutGroup>
      </div>

      <div className="px-5">
        {isLoading && (
          <div className="space-y-3 pt-2">
            {[1, 2, 3, 4].map((n) => (
              <Esqueleto key={n} className="h-28 rounded-3xl" />
            ))}
          </div>
        )}

        {!isLoading && grupos.length === 0 && (
          <Vacio icono={<SearchX className="size-7" />} titulo="Sin resultados" texto={'No encontramos "' + q + '". Prueba con otra palabra.'} />
        )}

        <AnimatePresence mode="popLayout">
          {grupos.map((g) => (
            <motion.section key={g.id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="pt-4">
              <h2 className="mb-3 text-lg font-extrabold">{g.nombre}</h2>
              <div className="space-y-3">
                <AnimatePresence mode="popLayout">
                  {g.productos.map((p) => (
                    <motion.div
                      key={p.id}
                      layout
                      initial={{ opacity: 0, scale: 0.96 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.96 }}
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    >
                      <TarjetaProducto producto={p} onAgregar={() => agregarRapido(p)} />
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </motion.section>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}

function Chip({ activo, onClick, children }: { activo: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={clsx('relative whitespace-nowrap rounded-full px-5 py-2.5 text-sm font-semibold transition-colors', activo ? 'text-white' : 'border border-cream-3 bg-white text-ink')}
    >
      {activo && <motion.span layoutId="chip-activo" className="absolute inset-0 rounded-full bg-ink" transition={{ type: 'spring', stiffness: 500, damping: 38 }} />}
      <span className="relative">{children}</span>
    </button>
  );
}

function TarjetaProducto({ producto: p, onAgregar }: { producto: Producto; onAgregar: () => void }) {
  return (
    <div className={clsx('flex gap-4 rounded-3xl bg-white p-3 pr-4', !p.disponible && 'opacity-55')}>
      <Link to={'/producto/' + p.id} className="shrink-0">
        <motion.div layoutId={'foto-' + p.id} className="size-24 overflow-hidden rounded-2xl">
          <ProductoImagen producto={p} className="size-full" tamanoIcono="size-9" />
        </motion.div>
      </Link>
      <div className="flex min-w-0 flex-1 flex-col">
        <Link to={'/producto/' + p.id}>
          <div className="flex items-center gap-2">
            <h3 className="truncate font-bold">{p.nombre}</h3>
            {p.es_mas_pedido && <span className="shrink-0 rounded-md bg-chuys-yellow px-1.5 py-0.5 text-[10px] font-bold">TOP</span>}
          </div>
          <p className="mt-0.5 line-clamp-2 text-[13px] leading-snug text-ink/55">{p.descripcion}</p>
        </Link>
        <div className="mt-auto flex items-center justify-between pt-2">
          <div className="flex items-center gap-3">
            <span className="text-lg font-extrabold">{dinero(p.precio)}</span>
            <span className="flex items-center gap-1 text-xs text-ink/45">
              <Clock className="size-3.5" /> {p.tiempo_preparacion_min} min
            </span>
          </div>
          {p.disponible ? (
            <button type="button" onClick={onAgregar} className="grid size-9 place-items-center rounded-xl bg-chuys-orange text-white transition active:scale-90" aria-label={'Agregar ' + p.nombre}>
              <Plus className="size-5" strokeWidth={2.6} />
            </button>
          ) : (
            <span className="text-xs font-semibold text-chuys-red">Agotado</span>
          )}
        </div>
      </div>
    </div>
  );
}
