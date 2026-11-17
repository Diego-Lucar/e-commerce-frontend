import { RenderMode, ServerRoute } from '@angular/ssr';

export const serverRoutes: ServerRoute[] = [
  { path: 'inicio', renderMode: RenderMode.Client },
  { path: 'colores', renderMode: RenderMode.Client },
  { path: 'tallas', renderMode: RenderMode.Client },
  { path: 'productos', renderMode: RenderMode.Client },
  { path: 'productos/:productId/variantes', renderMode: RenderMode.Client },
  { path: 'pedidos', renderMode: RenderMode.Client },
  { path: 'categorias', renderMode: RenderMode.Client },
  { path: 'categorias/:categoryId/subcategorias', renderMode: RenderMode.Client },
  { path: 'banners', renderMode: RenderMode.Client },
  { path: 'tienda/categoria/:categoryId', renderMode: RenderMode.Client },
  { path: '**', renderMode: RenderMode.Prerender },
];
