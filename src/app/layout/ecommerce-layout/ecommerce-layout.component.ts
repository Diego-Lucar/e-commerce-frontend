import { Component, computed, inject } from '@angular/core';
import { Location } from '@angular/common';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter, map } from 'rxjs';
import { TiendaNavbarComponent } from '../../components/ecommerce/tienda-navbar/tienda-navbar.component';
import { StoreFooterComponent } from '../../components/ecommerce/store-footer/store-footer.component';

@Component({
  imports: [RouterOutlet, TiendaNavbarComponent, StoreFooterComponent],
  selector: 'app-ecommerce-layout',
  templateUrl: './ecommerce-layout.component.html',
})
export class EcommerceLayoutComponent {
  private readonly router = inject(Router);
  private readonly location = inject(Location);
  private readonly currentUrl = toSignal(
    this.router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd),
      map((event) => event.urlAfterRedirects),
    ),
    { initialValue: this.location.path() },
  );

  /** El home es la única ruta con banner a pantalla completa (hero). */
  protected readonly isHome = computed(() => this.esHome(this.currentUrl()));

  private esHome(url: string): boolean {
    const segments = this.router.parseUrl(url).root.children['primary']?.segments ?? [];
    const path = segments.map((segment) => segment.path).join('/');
    return path === '' || path === 'tienda';
  }
}
