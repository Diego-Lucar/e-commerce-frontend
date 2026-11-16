import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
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
      lucideImagePlay
    }),
  ],
  styles: ``,
  templateUrl: './admin-sidebar.component.html',
})
export class AdminSidebarComponent {
  protected readonly _items = [
    {
      title: 'Inicio',
      icon: 'lucideHouse',
      url: '/inicio',
    },
    {
      title: 'Categorias',
      icon: 'lucideCombine',
      url: '/categorias',
    },
    {
      title: 'Colores',
      icon: 'lucidePalette',
      url: '/colores',
    },
    {
      title: 'Tallas',
      icon: 'lucideBlocks',
      url: '/tallas',
    },
    {
      title: 'Productos',
      icon: 'lucidePackageOpen',
      url: '/productos',
    },
    {
      title: 'Banners',
      icon: 'lucideImagePlay',
      url: '/banners',
    },
    {
      title: 'Pedidos',
      icon: 'lucideStore',
      url: '/pedidos',
    },
  ];
}
