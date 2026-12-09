import { Routes } from '@angular/router';
import { AdminLayoutComponent } from './layout/admin-layout/admin-layout.component';
import { authGuard } from './core/guards/auth.guard';
import { adminChildGuard, adminGuard } from './core/guards/admin.guard';
import { EcommerceLayoutComponent } from './layout/ecommerce-layout/ecommerce-layout.component';

export const routes: Routes = [
  {
    path: '',
    component: EcommerceLayoutComponent,
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./components/ecommerce/store-page/store-page.component').then(
            (e) => e.StorePageComponent,
          ),
      },
      {
        path: 'tienda/productos',
        data: { view: 'all-products' },
        loadComponent: () =>
          import('./components/ecommerce/store-page/store-page.component').then(
            (e) => e.StorePageComponent,
          ),
      },
      {
        path: 'tienda',
        loadComponent: () =>
          import('./components/ecommerce/store-page/store-page.component').then(
            (e) => e.StorePageComponent,
          ),
      },
      {
        path: 'tienda/categoria/:categoryId',
        loadComponent: () =>
          import('./components/ecommerce/store-page/store-page.component').then(
            (e) => e.StorePageComponent,
          ),
      },
      {
        path: 'tienda/producto/:productId/detalle',
        loadComponent: () =>
          import('./components/ecommerce/store-product-detail/store-product-detail.component').then(
            (e) => e.StoreProductDetailComponent,
          ),
      },
      {
        path: 'checkout',
        canActivate: [authGuard],
        loadComponent: () =>
          import('./components/ecommerce/store-checkout/store-checkout.component').then(
            (e) => e.StoreCheckoutComponent,
          ),
      },
    ],
  },
  {
    path: 'dashboard',
    component: AdminLayoutComponent,
    canActivate: [authGuard, adminGuard],
    canActivateChild: [adminChildGuard],
    children: [
      {
        path: '',
        pathMatch: 'full',
        redirectTo: 'inicio',
      },
      {
        path: 'inicio',
        loadComponent: () =>
          import('./components/admin/admin-home/admin-home.component').then(
            (e) => e.AdminHomeComponent,
          ),
      },
      {
        path: 'colores',
        loadComponent: () =>
          import('./components/admin/admin-colors/admin-colors.component').then(
            (e) => e.AdminColorsComponent,
          ),
      },
      {
        path: 'tallas',
        loadComponent: () =>
          import('./components/admin/admin-sizes/admin-sizes.component').then(
            (e) => e.AdminSizesComponent,
          ),
      },
      {
        path: 'productos',
        loadComponent: () =>
          import('./components/admin/admin-products/admin-products.component').then(
            (e) => e.AdminProductsComponent,
          ),
      },
      {
        path: 'productos/:productId/variantes',
        loadComponent: () =>
          import('./components/admin/admin-product-variants/admin-product-variants.component').then(
            (e) => e.AdminProductVariantsComponent,
          ),
      },
      {
        path: 'pedidos',
        loadComponent: () =>
          import('./components/admin/admin-orders/admin-orders.component').then(
            (e) => e.AdminOrdersComponent,
          ),
      },
      {
        path: 'categorias',
        loadComponent: () =>
          import('./components/admin/admin-categories/admin-categories.component').then(
            (e) => e.AdminCategoriesComponent,
          ),
      },
      {
        path: 'categorias/:categoryId/subcategorias',
        loadComponent: () =>
          import('./components/admin/admin-subcategories/admin-subcategories.component').then(
            (e) => e.AdminSubcategoriesComponent,
          ),
      },
      {
        path: 'banners',
        loadComponent: () =>
          import('./components/admin/admin-banner/admin-banner.component').then(
            (e) => e.AdminBannerComponent,
          ),
      },
    ],
  },
  {
    path: '',
    loadComponent: () =>
      import('./components/ecommerce/auth-page/auth-page.component').then(
        (e) => e.AuthPageComponent,
      ),
    children: [
      {
        path: 'login',
        children: [],
      },
      {
        path: 'registro',
        children: [],
      },
    ],
  },
  {
    path: 'perfil',
    canActivate: [authGuard],
    component: EcommerceLayoutComponent,
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./components/ecommerce/profile/profile.component').then(
            (e) => e.ProfileComponent,
          ),
      },
    ],
  },
  {
    path: '**',
    loadComponent: () =>
      import('./components/ecommerce/not-found/not-found.component').then(
        (e) => e.NotFoundComponent,
      ),
  },
];
