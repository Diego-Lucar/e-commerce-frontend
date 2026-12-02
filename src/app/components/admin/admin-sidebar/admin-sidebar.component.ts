import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideBlocks,
  lucideCombine,
  lucideHouse,
  lucideImagePlay,
  lucideLogOut,
  lucidePackageOpen,
  lucidePalette,
  lucideShoppingBag,
  lucideStore,
} from '@ng-icons/lucide';
import { HlmButton } from '@spartan-ng/helm/button';
import { HlmSidebarImports } from '@spartan-ng/helm/sidebar';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  imports: [NgIcon, HlmSidebarImports, HlmButton, RouterLink, RouterLinkActive],
  selector: 'app-admin-sidebar',
  providers: [
    provideIcons({
      lucideHouse,
      lucideCombine,
      lucidePalette,
      lucideBlocks,
      lucidePackageOpen,
      lucideStore,
      lucideShoppingBag,
      lucideLogOut,
      lucideImagePlay,
    }),
  ],
  styles: ``,
  templateUrl: './admin-sidebar.component.html',
})
export class AdminSidebarComponent {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  onLogout(): void {
    this.authService.logout();
    this.router.navigateByUrl('/login');
  }

  protected readonly _items = [
    {
      title: 'Inicio',
      icon: 'lucideHouse',
      url: '/dashboard/inicio',
    },
    {
      title: 'Categorias',
      icon: 'lucideCombine',
      url: '/dashboard/categorias',
    },
    {
      title: 'Colores',
      icon: 'lucidePalette',
      url: '/dashboard/colores',
    },
    {
      title: 'Tallas',
      icon: 'lucideBlocks',
      url: '/dashboard/tallas',
    },
    {
      title: 'Productos',
      icon: 'lucidePackageOpen',
      url: '/dashboard/productos',
    },
    {
      title: 'Banners',
      icon: 'lucideImagePlay',
      url: '/dashboard/banners',
    },
    {
      title: 'Pedidos',
      icon: 'lucideStore',
      url: '/dashboard/pedidos',
    },
  ];
}
