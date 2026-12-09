import { RenderMode, ServerRoute } from '@angular/ssr';

export const serverRoutes: ServerRoute[] = [
  { path: '', renderMode: RenderMode.Prerender },
  { path: 'tienda', renderMode: RenderMode.Prerender },
  { path: 'dashboard', renderMode: RenderMode.Client },
  { path: 'dashboard/inicio', renderMode: RenderMode.Client },
  { path: 'dashboard/colores', renderMode: RenderMode.Client },
  { path: 'dashboard/tallas', renderMode: RenderMode.Client },
  { path: 'dashboard/productos', renderMode: RenderMode.Client },
  { path: 'dashboard/productos/:productId/variantes', renderMode: RenderMode.Client },
  { path: 'dashboard/pedidos', renderMode: RenderMode.Client },
  { path: 'dashboard/categorias', renderMode: RenderMode.Client },
  { path: 'dashboard/categorias/:categoryId/subcategorias', renderMode: RenderMode.Client },
  { path: 'dashboard/banners', renderMode: RenderMode.Client },
  { path: 'tienda/categoria/:categoryId', renderMode: RenderMode.Client },
  { path: 'tienda/producto/:productId/detalle', renderMode: RenderMode.Client },
  { path: 'login', renderMode: RenderMode.Client },
  { path: 'registro', renderMode: RenderMode.Client },
  { path: 'perfil', renderMode: RenderMode.Client },
  { path: 'checkout', renderMode: RenderMode.Client },
  { path: '**', renderMode: RenderMode.Server, status: 404 },
];
