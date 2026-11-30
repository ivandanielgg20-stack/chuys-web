import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import App from '@/App';
import '@/index.css';

/**
 * Caché compartida de datos de la API:
 * - staleTime: durante 30 s los datos se consideran frescos (no se vuelven a pedir)
 * - refetchOnWindowFocus: al regresar a la pestaña se sincroniza solo
 * - retry: reintenta 1 vez, pero nunca en errores 4xx (son errores del cliente)
 */
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      refetchOnWindowFocus: true,
      retry: (intentos, error) => {
        const status = (error as { status?: number }).status;
        if (status !== undefined && status >= 400 && status < 500) {
          return false;
        }
        return intentos < 1;
      },
    },
  },
});

// Service Worker (PWA): solo en producción, para no interferir con la recarga de Vite
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {
      // Si el navegador no lo permite (ej. sin HTTPS) la app sigue funcionando normal
    });
  });
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <App />
    </QueryClientProvider>
  </StrictMode>,
);
