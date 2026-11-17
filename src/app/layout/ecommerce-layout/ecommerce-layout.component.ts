import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { TiendaNavbarComponent } from '../../components/ecommerce/tienda-navbar/tienda-navbar.component';
import { StoreFooterComponent } from '../../components/ecommerce/store-footer/store-footer.component';

@Component({
  imports: [RouterOutlet, TiendaNavbarComponent, StoreFooterComponent],
  selector: 'app-ecommerce-layout',
  templateUrl: './ecommerce-layout.component.html',
})
export class EcommerceLayoutComponent {}
