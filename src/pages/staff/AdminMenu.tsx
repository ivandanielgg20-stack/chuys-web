import { useMemo, useState, type FormEvent, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import clsx from 'clsx';
import { Pencil, Plus, Search, Star, Trash2, X } from 'lucide-react';
import { ProductoImagen } from '@/components/ProductoImagen';
import { Boton, Esqueleto } from '@/components/ui';
import { useAlternarProducto, useCategorias, useEliminarProducto, useGuardarProducto, useProductos } from '@/hooks/queries';
import { ApiError } from '@/lib/api';
import { dinero } from '@/lib/format';
import { toast } from '@/stores/toast';
import type { Categoria, Producto } from '@/lib/types';

/**
 * Administración del menú (solo admin). Usa los 5 endpoints de productos:
 * GET lista, POST crear, PUT actualizar, DELETE eliminar (y GET por id en la app).
 */
export default function AdminMenu() {
  const { data: productos, isLoading } = useProductos();
  const { data: categorias } = useCategorias();
  const alternar = useAlternarProducto();
  const eliminar = useEliminarProducto();

  const [filtro, setFiltro] = useState('');
  const [editando, setEditando] = useState<Producto | 'nuevo' | null>(null);
  const [porEliminar, setPorEliminar] = useState<Producto | null>(null);

  const visibles = useMemo(() => {
    if (!productos) {
      return [];
    }
    const texto = filtro.trim().toLowerCase();
    if (texto === '') {
      return productos;
    }
    return productos.filter((p) => p.nombre.toLowerCase().includes(texto) || (p.categoria ?? '').toLowerCase().includes(texto));
  }, [productos, filtro]);

  function cambiar(p: Producto, campo: 'disponible' | 'es_mas_pedido') {
    alternar.mutate(
      { id: p.id, campo, valor: !p[campo] },
      { onError: (e) => toast.error('No se pudo actualizar', e instanceof ApiError ? e.detalle : undefined) },
    );
  }

  async function confirmarEliminar() {
    if (!porEliminar) {
      return;
    }
    try {
      await eliminar.mutateAsync(porEliminar.id);
      toast.exito(porEliminar.nombre + ' eliminado');
      setPorEliminar(null);
    } catch (e) {
      toast.error('No se pudo eliminar', e instanceof ApiError ? e.detalle : undefined);
    }
  }

  return (
    <div className="p-6 lg:p-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm text-ink/50">{productos ? productos.length + ' productos' : 'Cargando…'}</p>
          <h1 className="text-3xl font-extrabold">Menú</h1>
        </div>
        <div className="flex gap-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-ink/40" />
            <input value={filtro} onChange={(e) => setFiltro(e.target.value)} placeholder="Buscar producto" className="input w-64 pl-12" />
          </div>
          <Boton variante="negro" onClick={() => setEditando('nuevo')}>
            <Plus className="size-5" /> Nuevo producto
          </Boton>
        </div>
      </div>

      <div className="mt-6 overflow-hidden rounded-3xl bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-cream-2 text-xs uppercase tracking-wide text-ink/45">
            <tr>
              <th className="px-5 py-4 font-semibold">Producto</th>
              <th className="px-3 py-4 font-semibold">Categoría</th>
              <th className="px-3 py-4 text-right font-semibold">Precio</th>
              <th className="px-3 py-4 text-center font-semibold">Disponible</th>
              <th className="px-3 py-4 text-center font-semibold">Más pedido</th>
              <th className="px-5 py-4 text-right font-semibold">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {isLoading &&
              [1, 2, 3, 4, 5].map((n) => (
                <tr key={n}>
                  <td colSpan={6} className="px-5 py-3">
                    <Esqueleto className="h-12" />
                  </td>
                </tr>
              ))}
            <AnimatePresence initial={false}>
              {visibles.map((p) => (
                <motion.tr key={p.id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, x: -30 }} className="border-b border-cream-2 last:border-0">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <ProductoImagen producto={p} className="size-12 shrink-0 rounded-xl" tamanoIcono="size-6" />
                      <div className="min-w-0">
                        <p className="font-bold">{p.nombre}</p>
                        <p className="line-clamp-1 max-w-xs text-xs text-ink/45">{p.descripcion}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-3 text-ink/70">{p.categoria}</td>
                  <td className="px-3 py-3 text-right font-bold">{dinero(p.precio)}</td>
                  <td className="px-3 py-3 text-center">
                    <Interruptor activo={p.disponible} onClick={() => cambiar(p, 'disponible')} />
                  </td>
                  <td className="px-3 py-3 text-center">
                    <button type="button" onClick={() => cambiar(p, 'es_mas_pedido')} className="rounded-lg p-2 transition hover:bg-cream" aria-label="Más pedido">
                      <Star className={clsx('size-5 transition', p.es_mas_pedido ? 'fill-chuys-yellow text-chuys-yellow' : 'text-ink/25')} />
                    </button>
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex justify-end gap-1">
                      <button type="button" onClick={() => setEditando(p)} className="rounded-lg p-2 text-ink/60 transition hover:bg-cream hover:text-ink" aria-label="Editar">
                        <Pencil className="size-4" />
                      </button>
                      <button type="button" onClick={() => setPorEliminar(p)} className="rounded-lg p-2 text-ink/60 transition hover:bg-chuys-red/10 hover:text-chuys-red" aria-label="Eliminar">
                        <Trash2 className="size-4" />
                      </button>
                    </div>
                  </td>
                </motion.tr>
              ))}
            </AnimatePresence>
          </tbody>
        </table>
      </div>

      <AnimatePresence>
        {editando !== null && categorias && (
          <FormularioProducto producto={editando === 'nuevo' ? null : editando} categorias={categorias} onCerrar={() => setEditando(null)} />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {porEliminar && (
          <Modal onCerrar={() => setPorEliminar(null)}>
            <h2 className="text-xl font-extrabold">¿Eliminar {porEliminar.nombre}?</h2>
            <p className="mt-2 text-sm text-ink/60">Se quitará del menú. Los pedidos anteriores conservan su nombre y precio.</p>
            <div className="mt-6 flex justify-end gap-3">
              <Boton variante="claro" onClick={() => setPorEliminar(null)}>
                Cancelar
              </Boton>
              <Boton variante="peligro" cargando={eliminar.isPending} onClick={confirmarEliminar}>
                <Trash2 className="size-4" /> Eliminar
              </Boton>
            </div>
          </Modal>
        )}
      </AnimatePresence>
    </div>
  );
}

function Interruptor({ activo, onClick }: { activo: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={activo}
      onClick={onClick}
      className={clsx('relative inline-flex h-7 w-12 items-center rounded-full p-1 transition-colors', activo ? 'bg-chuys-green' : 'bg-cream-3')}
    >
      <motion.span layout transition={{ type: 'spring', stiffness: 700, damping: 35 }} className={clsx('size-5 rounded-full bg-white shadow', activo ? 'ml-auto' : '')} />
    </button>
  );
}

function Modal({ children, onCerrar }: { children: ReactNode; onCerrar: () => void }) {
  return (
    <motion.div className="fixed inset-0 z-50 grid place-items-center bg-ink/50 p-4 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onCerrar}>
      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 16, scale: 0.97 }}
        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-lg rounded-3xl bg-cream p-6 shadow-2xl"
      >
        <button type="button" onClick={onCerrar} className="absolute right-4 top-4 rounded-xl p-2 text-ink/50 hover:bg-cream-2" aria-label="Cerrar">
          <X className="size-5" />
        </button>
        {children}
      </motion.div>
    </motion.div>
  );
}

interface FormularioProps {
  producto: Producto | null;
  categorias: Categoria[];
  onCerrar: () => void;
}

function FormularioProducto({ producto, categorias, onCerrar }: FormularioProps) {
  const guardar = useGuardarProducto();
  const [errores, setErrores] = useState<Record<string, string[]>>({});

  const [nombre, setNombre] = useState(producto?.nombre ?? '');
  const [descripcion, setDescripcion] = useState(producto?.descripcion ?? '');
  const [precio, setPrecio] = useState(producto ? String(producto.precio) : '');
  const [categoriaId, setCategoriaId] = useState(producto ? producto.categoria_id : categorias[0]?.id ?? 1);
  const [tiempo, setTiempo] = useState(producto ? String(producto.tiempo_preparacion_min) : '10');
  const [imagenUrl, setImagenUrl] = useState(producto?.imagen_url ?? '');

  function error(campo: string): string | undefined {
    if (errores[campo]) {
      return errores[campo][0];
    }
    return undefined;
  }

  async function enviar(e: FormEvent) {
    e.preventDefault();
    setErrores({});
    try {
      await guardar.mutateAsync({
        id: producto?.id,
        datos: {
          categoria_id: categoriaId,
          nombre: nombre.trim(),
          descripcion: descripcion.trim() || null,
          precio: Number(precio),
          tiempo_preparacion_min: Number(tiempo),
          imagen_url: imagenUrl.trim() || null,
        },
      });
      toast.exito(producto ? 'Producto actualizado' : 'Producto creado', nombre);
      onCerrar();
    } catch (err) {
      if (err instanceof ApiError) {
        setErrores(err.errors);
        if (Object.keys(err.errors).length === 0) {
          toast.error(err.message);
        }
      }
    }
  }

  return (
    <Modal onCerrar={onCerrar}>
      <h2 className="text-xl font-extrabold">{producto ? 'Editar producto' : 'Nuevo producto'}</h2>
      <form onSubmit={enviar} className="mt-5 grid grid-cols-2 gap-3">
        <Campo etiqueta="Nombre" error={error('nombre')} className="col-span-2">
          <input className="input" value={nombre} onChange={(e) => setNombre(e.target.value)} />
        </Campo>
        <Campo etiqueta="Descripción" error={error('descripcion')} className="col-span-2">
          <textarea className="input resize-none" rows={2} value={descripcion} onChange={(e) => setDescripcion(e.target.value)} />
        </Campo>
        <Campo etiqueta="Precio (IVA incluido)" error={error('precio')}>
          <input className="input" inputMode="decimal" value={precio} onChange={(e) => setPrecio(e.target.value)} />
        </Campo>
        <Campo etiqueta="Tiempo (min)" error={error('tiempo_preparacion_min')}>
          <input className="input" inputMode="numeric" value={tiempo} onChange={(e) => setTiempo(e.target.value)} />
        </Campo>
        <Campo etiqueta="Categoría" error={error('categoria_id')} className="col-span-2">
          <select className="input" value={categoriaId} onChange={(e) => setCategoriaId(Number(e.target.value))}>
            {categorias.map((c) => (
              <option key={c.id} value={c.id}>
                {c.nombre}
              </option>
            ))}
          </select>
        </Campo>
        <Campo etiqueta="URL de imagen (opcional)" error={error('imagen_url')} className="col-span-2">
          <input className="input" value={imagenUrl} onChange={(e) => setImagenUrl(e.target.value)} placeholder="https://…" />
        </Campo>
        <div className="col-span-2 mt-3 flex justify-end gap-3">
          <Boton type="button" variante="claro" onClick={onCerrar}>
            Cancelar
          </Boton>
          <Boton type="submit" cargando={guardar.isPending}>
            {producto ? 'Guardar cambios' : 'Crear producto'}
          </Boton>
        </div>
      </form>
    </Modal>
  );
}

function Campo({ etiqueta, error, className, children }: { etiqueta: string; error?: string; className?: string; children: ReactNode }) {
  return (
    <label className={clsx('block', className)}>
      <span className="mb-1.5 block text-xs font-semibold text-ink/60">{etiqueta}</span>
      {children}
      {error && <span className="mt-1 block text-xs font-medium text-chuys-red">{error}</span>}
    </label>
  );
}
