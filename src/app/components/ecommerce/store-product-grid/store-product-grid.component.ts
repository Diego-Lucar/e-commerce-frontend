import { CurrencyPipe } from '@angular/common';
import { Component, inject, input } from '@angular/core';
import { Product } from '../../../core/models/product.model';
import { ProductService } from '../../../core/services/product.service';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-store-product-grid',
  imports: [CurrencyPipe, RouterLink],
  templateUrl: './store-product-grid.component.html',
})
export class StoreProductGridComponent {
  private readonly productService = inject(ProductService);
  readonly products = input.required<Product[]>();

  protected imageUrl(product: Product): string | null {
    const image = product.images[0];
    return image ? this.productService.imageUrl(image.id) : null;
  }
}
