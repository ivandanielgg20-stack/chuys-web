import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { useAuth } from '@/stores/auth';
import type { EstadoPedido, Pedido, PedidoInput, Producto, ProductoInput } from '@/lib/types';

// ============================================================
//  Claves de caché: un solo lugar para que todas las pantallas
//  compartan los mismos datos y se sincronicen entre sí.
// ============================================================
export const claves = {
  categorias: ['categorias'] as const,
  productos: ['productos'] as const,
  producto: (id: number) => ['productos', id] as const,
  pedidos: ['pedidos'] as const,
  pedido: (id: number) => ['pedidos', id] as const,
  yo: ['yo'] as const,
};

const ESTADOS_ACTIVOS: EstadoPedido[] = ['recibido', 'en_preparacion', 'listo'];

export function esActivo(estado: EstadoPedido): boolean {
  return ESTADOS_ACTIVOS.includes(estado);
}

// ---------------- Catálogo ----------------

export function useCategorias() {
  return useQuery({
    queryKey: claves.categorias,
    queryFn: async () => (await api.categorias()).data,
    staleTime: 5 * 60_000,
  });
}

export function useProductos() {
  return useQuery({
    queryKey: claves.productos,
    queryFn: async () => (await api.productos()).data,
    staleTime: 60_000,
  });
}

/**
 * Busca el producto primero en la lista que ya está en caché (abre al instante)
 * y en segundo plano lo pide a la API para tenerlo actualizado.
 */
export function useProducto(id: number) {
  const queryClient = useQueryClient();
  return useQuery({
    queryKey: claves.producto(id),
    queryFn: async () => (await api.producto(id)).data,
    enabled: Number.isFinite(id),
    initialData: () => {
      const lista = queryClient.getQueryData<Producto[]>(claves.productos);
      if (!lista) {
        return undefined;
      }
      for (const p of lista) {
        if (p.id === id) {
          return p;
        }
      }
      return undefined;
    },
  });
}

export function useGuardarProducto() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (args: { id?: number; datos: ProductoInput }) => {
      if (args.id) {
        return (await api.actualizarProducto(args.id, args.datos)).data;
      }
      return (await api.crearProducto(args.datos)).data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: claves.productos });
      queryClient.invalidateQueries({ queryKey: claves.categorias });
    },
  });
}

/** Cambio rápido (disponible / más pedido) con actualización optimista */
export function useAlternarProducto() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (args: { id: number; campo: 'disponible' | 'es_mas_pedido'; valor: boolean }) => {
      return (await api.actualizarProducto(args.id, { [args.campo]: args.valor })).data;
    },
    onMutate: async (args) => {
      await queryClient.cancelQueries({ queryKey: claves.productos });
      const anterior = queryClient.getQueryData<Producto[]>(claves.productos);
      queryClient.setQueryData<Producto[]>(claves.productos, (lista) => {
        if (!lista) {
          return lista;
        }
        return lista.map((p) => (p.id === args.id ? { ...p, [args.campo]: args.valor } : p));
      });
      return { anterior };
    },
    onError: (_error, _args, contexto) => {
      if (contexto) {
        queryClient.setQueryData(claves.productos, contexto.anterior);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: claves.productos });
    },
  });
}

export function useEliminarProducto() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => api.eliminarProducto(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: claves.productos });
      queryClient.invalidateQueries({ queryKey: claves.categorias });
    },
  });
}

// ---------------- Sesión ----------------

/** Refresca los datos del usuario (puntos, dirección) cuando hay sesión */
export function useYo() {
  const token = useAuth((s) => s.token);
  const setUser = useAuth((s) => s.setUser);
  return useQuery({
    queryKey: claves.yo,
    queryFn: async () => {
      const r = await api.yo();
      setUser(r.user);
      return r.user;
    },
    enabled: token !== null,
    staleTime: 30_000,
  });
}

// ---------------- Pedidos ----------------

/**
 * Lista de pedidos. Para el cliente son los suyos; para cocina/admin, todos.
 * intervalo: cada cuántos ms se vuelve a consultar (sincronización en vivo).
 */
export function usePedidos(intervalo: number | false = false) {
  const token = useAuth((s) => s.token);
  return useQuery({
    queryKey: claves.pedidos,
    queryFn: async () => (await api.pedidos()).data,
    enabled: token !== null,
    refetchInterval: intervalo,
    refetchIntervalInBackground: false,
  });
}

/** Un pedido; se actualiza cada 5 s mientras siga activo */
export function usePedido(id: number) {
  const queryClient = useQueryClient();
  return useQuery({
    queryKey: claves.pedido(id),
    queryFn: async () => (await api.pedido(id)).data,
    enabled: Number.isFinite(id),
    initialData: () => {
      const lista = queryClient.getQueryData<Pedido[]>(claves.pedidos);
      if (!lista) {
        return undefined;
      }
      for (const p of lista) {
        if (p.id === id) {
          return p;
        }
      }
      return undefined;
    },
    initialDataUpdatedAt: 0,
    refetchInterval: (query) => {
      const pedido = query.state.data;
      if (pedido && !esActivo(pedido.estado)) {
        return false;
      }
      return 5000;
    },
  });
}

export function useCrearPedido() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (datos: PedidoInput) => (await api.crearPedido(datos)).data,
    onSuccess: (pedido) => {
      queryClient.setQueryData(claves.pedido(pedido.id), pedido);
      queryClient.invalidateQueries({ queryKey: claves.pedidos });
    },
  });
}

/**
 * Cocina: mueve la tarjeta de columna AL INSTANTE (optimista) y luego
 * confirma con la API. Si la API responde error, la regresa a su lugar.
 */
export function useCambiarEstado() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: ['cambiar-estado'],
    mutationFn: async (args: { id: number; estado: EstadoPedido }) => (await api.cambiarEstado(args.id, args.estado)).data,
    onMutate: async (args) => {
      await queryClient.cancelQueries({ queryKey: claves.pedidos });
      const anterior = queryClient.getQueryData<Pedido[]>(claves.pedidos);
      queryClient.setQueryData<Pedido[]>(claves.pedidos, (lista) => {
        if (!lista) {
          return lista;
        }
        return lista.map((p) => (p.id === args.id ? { ...p, estado: args.estado } : p));
      });
      return { anterior };
    },
    onError: (_error, _args, contexto) => {
      if (contexto && contexto.anterior) {
        queryClient.setQueryData(claves.pedidos, contexto.anterior);
      }
    },
    onSuccess: (pedido) => {
      queryClient.setQueryData(claves.pedido(pedido.id), pedido);
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: claves.pedidos });
    },
  });
}
