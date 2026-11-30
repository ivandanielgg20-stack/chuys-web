# Los Chuys Burgers · Web (chuys-web)

Frontend de **Los Chuys Burgers**: app de clientes (menú, carrito, pedidos con seguimiento en vivo, ubicación) y pantallas de personal (cocina y administración del menú). Consume la API REST [`chuys-api`](https://github.com/ivandanielgg20-stack/chuys-api) (Laravel 13 + Eloquent + MySQL) desplegada en Oracle Cloud.

| Tecnología | Uso |
|---|---|
| React 19 + TypeScript | Interfaz y tipado de los datos de la API |
| Vite 6 | Servidor de desarrollo y compilación |
| Tailwind CSS 4 | Estilos con la paleta de la marca (`src/index.css`) |
| Motion | Animaciones (transiciones, tarjetas, contadores) |
| TanStack Query | Caché y sincronización con la API (polling en cocina y seguimiento) |
| Zustand | Estado global: sesión y carrito (persistidos en localStorage) |
| React Router 7 | Rutas y protección por rol |

## Requisitos

- Node.js 20 o superior
- La API corriendo (por defecto `http://40.233.8.184/api/v1`)

## Instalación

```bash
npm install
cp .env.example .env      # en Windows: copy .env.example .env
npm run dev
```

Abre http://localhost:5173

## Scripts

| Comando | Qué hace |
|---|---|
| `npm run dev` | Servidor de desarrollo con recarga automática |
| `npm run build` | Revisa tipos y genera la versión de producción en `dist/` |
| `npm run preview` | Sirve la carpeta `dist/` para probar el build |
| `npm run typecheck` | Solo revisa los tipos de TypeScript |

## Cuentas de prueba

Creadas por el `UserSeeder` de la API (contraseña `Chuys2026!`):

| Rol | Correo | Pantalla |
|---|---|---|
| Cliente | cliente@chuys.com | App de clientes |
| Cocina | cocina@chuys.com | `/cocina` |
| Admin | admin@chuys.com | `/cocina` y `/admin/menu` |

## Pantallas

| Ruta | Pantalla | Endpoints |
|---|---|---|
| `/login` | Iniciar sesión / crear cuenta | `POST /auth/login`, `POST /auth/register` |
| `/` | Inicio: lo más pedido, pedido en curso, puntos | `GET /productos`, `GET /categorias`, `GET /pedidos` |
| `/menu` | Menú con búsqueda y filtro por categoría | `GET /productos` |
| `/producto/:id` | Detalle: presentación, extras, cantidad | `GET /productos/{id}` |
| `/carrito` | Tu pedido: entrega, pago, confirmar | `POST /pedidos` |
| `/pedidos` | Mis pedidos | `GET /pedidos` |
| `/pedidos/:id` | Seguimiento en vivo (cada 5 s) | `GET /pedidos/{id}` |
| `/ubicacion` | Mapa, cómo llegar, horario | — |
| `/cuenta` | Datos y puntos Chuys | `GET /auth/me`, `POST /auth/logout` |
| `/cocina` | Tablero de cocina en vivo (cada 4 s) | `GET /pedidos`, `PATCH /pedidos/{id}/estado` |
| `/admin/menu` | Alta, edición, baja y disponibilidad de productos | `POST`, `PUT`, `DELETE /productos` |

## Estructura

```
src/
├── main.tsx              # Punto de entrada: React Query + App
├── App.tsx               # Rutas (carga diferida por pantalla)
├── config.ts             # URL de la API, datos del negocio, precios de extras
├── index.css             # Tailwind + paleta de la marca
├── assets/               # Logo y fotos
├── lib/
│   ├── api.ts            # Cliente HTTP (token, errores 400/401/404…)
│   ├── types.ts          # Tipos iguales a los Resources de Laravel
│   ├── pricing.ts        # Mismo cálculo de precios e IVA que el backend
│   ├── format.ts         # Dinero, horas, etiquetas
│   └── images.ts         # Foto por producto/categoría
├── stores/               # Zustand: auth, carrito, notificaciones
├── hooks/queries.ts      # Todas las consultas y mutaciones a la API
├── components/           # Layouts, barra inferior, UI reutilizable
└── pages/                # Una pantalla por archivo (staff/ = personal)
```

## Decisiones técnicas

- **El servidor manda en los precios.** El carrito calcula totales solo para mostrarlos; al confirmar se envían únicamente producto, cantidad, presentación y extras, y la API recalcula todo.
- **Sincronización.** TanStack Query comparte una sola caché: si la cocina cambia un estado, el seguimiento del cliente lo refleja en ≤ 5 s. En cocina, los cambios son *optimistas* (la tarjeta se mueve al instante y se revierte si la API falla).
- **Rendimiento.** Cada pantalla se descarga solo cuando se visita (`React.lazy`), las imágenes son WebP con carga diferida y los datos del menú se reutilizan desde caché.
- **Accesibilidad.** Las animaciones respetan la opción "reducir movimiento" del sistema (`MotionConfig reducedMotion="user"`).
- **Sesión.** El token de Sanctum se guarda en localStorage y viaja en `Authorization: Bearer`. Un 401 cierra la sesión automáticamente.

## Configuración del negocio

En `src/config.ts` se llenan el teléfono y WhatsApp reales; mientras estén vacíos, los botones de llamar aparecen deshabilitados.

---

Autor: Iván Daniel García García
