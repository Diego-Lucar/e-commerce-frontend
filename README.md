# E-commerce Frontend (IMILLA)

Aplicación web de la tienda de ropa **IMILLA** y su panel de administración. Construida con **Angular 22**, **Tailwind CSS 4**, **Spartan UI**, **Signals / Signal Forms** y **Angular SSR**.

---

## Tabla de contenidos

- [Stack](#stack)
- [Requisitos](#requisitos)
- [Instalación y ejecución](#instalación-y-ejecución)
- [Conexión con el Backend](#conexión-con-el-backend)
- [Rutas principales](#rutas-principales)
- [Flujo del carrito y pedidos](#flujo-del-carrito-y-pedidos)
- [Scripts disponibles](#scripts-disponibles)
- [Estructura del proyecto](#estructura-del-proyecto)
- [Solución de problemas frecuentes](#solución-de-problemas-frecuentes)

---

## Stack

| Componente | Versión |
|---|---|
| Angular & Angular SSR | 22.2.x |
| TypeScript | 6.0.x |
| Tailwind CSS | 4.1.x |
| Spartan UI (`@spartan-ng/brain` + Helm) | 1.8.x |
| Lucide Icons (`@ng-icons/lucide`) | 32–33 |
| ApexCharts (`ng-apexcharts`) | 3.2.x / 8.9.x |
| Vitest | 5.0.x |
| Gestor de paquetes | **Bun 1.3.14+** |

## Requisitos

> **Muy importante:** Angular 22 exige versiones recientes de Node.js y este proyecto utiliza **Bun** como gestor de paquetes (`bun.lock`).

1. **Node.js** en una de las versiones soportadas por `@angular/core 22.2.x`:
   - **`^22.22.3`** (22.22.3 o superior en la rama 22)
   - **`^24.15.0`** (24.15.0 o superior en la rama 24)
   - **`>=26.0.0`**

   Verifica tu versión con `node -v`. Versiones como Node 20 LTS o Node `22.12` / `22.14` no son compatibles con Angular CLI 22.2.

2. **Bun `>= 1.3.14`** (`bun -v`):
   - Instalación en Windows (PowerShell):
     ```powershell
     powershell -c "irm bun.sh/install.ps1 | iex"
     ```
   - Instalación en Linux / macOS:
     ```bash
     curl -fsSL https://bun.sh/install | bash
     ```

3. **Backend en ejecución** en `http://localhost:8080` (ver `ecommerce_backend/README.md`).

## Instalación y ejecución

Desde la carpeta `ecommerce-frontend/`:

1. **Instalar dependencias usando Bun** (respetando `bun.lock`):

   ```bash
   bun install
   ```

2. **Levantar el servidor de desarrollo:**

   ```bash
   bun start
   ```

3. Abrir en el navegador: **<http://localhost:4200>**

> **Puerto obligatorio (`4200`):** El backend solo tiene habilitado CORS para `http://localhost:4200`. Asegúrate de que el puerto `4200` esté libre al ejecutar `bun start`.

## Conexión con el Backend

La URL de la API se configura en:

- Desarrollo: `src/environments/environments.development.ts`
- Producción: `src/environments/environments.ts`

```ts
export const environment = {
  production: false,
  apiUrl: 'http://localhost:8080/api',
};
```

Si tu backend corre en otro host o puerto, ajusta `apiUrl` (y actualiza `CorsConfig.java` en el backend).

## Rutas principales

### Tienda pública y cliente

| Ruta | Descripción | Acceso |
|---|---|---|
| `/` y `/tienda` | Catálogo principal y banners | Público |
| `/tienda/categoria/:categoryId` | Productos filtrados por categoría/subcategoría | Público |
| `/tienda/producto/:productId/detalle` | Detalle de prenda, selección de color/talla y añadir a la cesta | Público |
| `/login` y `/registro` | Inicio de sesión y creación de cuenta (soporta `?redirect=`) | Público |
| `/checkout` | Selección/registro de dirección, validación de stock y confirmación por WhatsApp | Autenticado (`authGuard`) |
| `/perfil` | Perfil del usuario y gestión de direcciones | Autenticado (`authGuard`) |

### Panel de administración

Protegido por `authGuard` + `adminGuard` (requiere usuario con rol `ADMIN`, que se asigna automáticamente al primer usuario registrado en el backend):

- `/dashboard/inicio` — Resumen y gráficos de métricas.
- `/dashboard/productos` y `/dashboard/productos/:productId/variantes` — Gestión de productos, imágenes y stock por variante.
- `/dashboard/categorias` y `/dashboard/categorias/:categoryId/subcategorias` — Categorías y subcategorías.
- `/dashboard/colores`, `/dashboard/tallas`, `/dashboard/banners` — Catálogos auxiliares y banners.
- `/dashboard/pedidos` — Gestión de estados de pedidos (`PENDIENTE`, `EN_PREPARACION`, `TERMINADO`, `CANCELADO`, `EXPIRADO`).

## Flujo del carrito y pedidos

1. **Almacenamiento en navegador:** `CartService` (`src/app/core/services/cart.service.ts`) persiste la cesta en `localStorage` bajo la clave `imilla.cart` con protección SSR (`isPlatformBrowser`), respetando el máximo de 20 variantes distintas exigido por el backend.
2. **Validación en tiempo real:** Al abrir el drawer lateral de la cesta en el navbar (`TiendaNavbarComponent`) o entrar a `/checkout`, se llama a `POST /api/orders/preview` para refrescar precios y verificar el stock disponible (`stock - reservedStock`).
3. **Checkout y WhatsApp:** En `/checkout` (`StoreCheckoutComponent`), el usuario autenticado elige o crea una dirección de entrega y confirma mediante `POST /api/orders`. Al recibir `201 Created`, se limpia `localStorage`, se muestra el comprobante con la reserva de 6 horas y se ofrece el enlace directo a WhatsApp (`order.whatsappUrl`).

## Scripts disponibles

```bash
# Servidor de desarrollo (http://localhost:4200)
bun start

# Compilación de producción (browser + server SSR en dist/)
bun run build

# Compilación en modo watch (desarrollo)
bun run watch

# Ejecutar pruebas unitarias con Vitest
bun test

# Ejecutar el servidor SSR ya compilado
bun run serve:ssr:ecommerce-frontend
```

## Estructura del proyecto

```
src/app/
├── components/
│   ├── admin/       # Vistas del panel administrativo (/dashboard/**)
│   └── ecommerce/   # Tienda, detalle de producto, navbar + sheet del carrito, checkout, perfil, login y registro
├── core/
│   ├── guards/      # authGuard, adminGuard, adminChildGuard
│   ├── interceptors/# authInterceptor (adjunta Bearer token)
│   ├── models/      # Interfaces TypeScript (productos, direcciones, pedidos, carrito)
│   └── services/    # ApiService, AuthService, CartService, OrderService, ProductService, etc.
├── layout/          # EcommerceLayoutComponent y AdminLayoutComponent
└── shared/          # Componentes UI de Spartan Helm y diálogos reutilizables
```

## Solución de problemas frecuentes

- **`The Angular CLI requires a minimum Node.js version of v22.22.3 or v24.15.0`**: Actualiza Node.js a `>= 22.22.3` o `>= 24.15.0` (recomendado usar `nvm` o `fnm`).
- **Errores de dependencias al instalar con `npm install`**: Borra `node_modules` y cualquier `package-lock.json` generado accidentalmente, e instala con `bun install`.
- **Peticiones bloqueadas por CORS**: Comprueba que Angular esté corriendo exactamente en `http://localhost:4200` y que el backend esté activo en `http://localhost:8080`.
- **Error `ERR_CONNECTION_REFUSED` hacia `:8080`**: El backend Spring Boot no está iniciado o falló al arrancar por falta del archivo `.env`.
- **Error `localStorage is not defined` o `sessionStorage is not defined` al editar código**: El proyecto usa SSR; cualquier acceso a APIs del navegador debe protegerse con `isPlatformBrowser(inject(PLATFORM_ID))`.
