import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router';
import { MotionConfig } from 'motion/react';
import { LayoutCliente } from '@/components/LayoutCliente';
import { LayoutStaff } from '@/components/LayoutStaff';
import { RutaProtegida } from '@/components/RutaProtegida';
import { CargandoPantalla } from '@/components/CargandoPantalla';
import { Toaster } from '@/components/Toaster';

// Cada pantalla se descarga solo cuando se visita (carga inicial más rápida)
const Login = lazy(() => import('@/pages/Login'));
const Inicio = lazy(() => import('@/pages/Inicio'));
const Menu = lazy(() => import('@/pages/Menu'));
const DetalleProducto = lazy(() => import('@/pages/DetalleProducto'));
const Carrito = lazy(() => import('@/pages/Carrito'));
const MisPedidos = lazy(() => import('@/pages/MisPedidos'));
const SeguimientoPedido = lazy(() => import('@/pages/SeguimientoPedido'));
const Ubicacion = lazy(() => import('@/pages/Ubicacion'));
const Cuenta = lazy(() => import('@/pages/Cuenta'));
const Cocina = lazy(() => import('@/pages/staff/Cocina'));
const AdminMenu = lazy(() => import('@/pages/staff/AdminMenu'));

export default function App() {
  return (
    // reducedMotion="user": respeta la opción "reducir movimiento" del sistema
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <Suspense fallback={<CargandoPantalla oscuro />}>
          <Routes>
            <Route path="/login" element={<Login />} />

            {/* App de clientes */}
            <Route element={<LayoutCliente />}>
              <Route index element={<Inicio />} />
              <Route path="menu" element={<Menu />} />
              <Route path="producto/:id" element={<DetalleProducto />} />
              <Route path="carrito" element={<Carrito />} />
              <Route path="ubicacion" element={<Ubicacion />} />
              <Route element={<RutaProtegida />}>
                <Route path="pedidos" element={<MisPedidos />} />
                <Route path="pedidos/:id" element={<SeguimientoPedido />} />
                <Route path="cuenta" element={<Cuenta />} />
              </Route>
            </Route>

            {/* Personal: cocina y administración */}
            <Route element={<RutaProtegida roles={['admin', 'cocina']} />}>
              <Route element={<LayoutStaff />}>
                <Route path="cocina" element={<Cocina />} />
                <Route element={<RutaProtegida roles={['admin']} />}>
                  <Route path="admin/menu" element={<AdminMenu />} />
                </Route>
              </Route>
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
      <Toaster />
    </MotionConfig>
  );
}
