import { CurrencyPipe } from '@angular/common';
import { Component, inject, input } from '@angular/core';
import { Product } from '../../../core/models/product.model';
import { ProductService } from '../../../core/services/product.service';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-store-product-grid',
  imports: [CurrencyPipe, RouterLink],
  templateUrl: './store-product-grid.component.html',
  styles: [
    `
      .product-link.all-products .product-image {
        transition: opacity 500ms ease-in-out, transform 250ms ease-out;
      }

      .product-link.all-products:hover .product-image,
      .product-link.all-products:focus-visible .product-image {
        transform: scale(1.04);
      }

      .product-link.has-alternate .product-image-primary,
      .product-link.has-alternate .product-image-alt {
        transition: opacity 500ms ease-in-out, transform 250ms ease-out;
        will-change: opacity;
      }

      .product-link.has-alternate:hover .product-image-primary,
      .product-link.has-alternate:focus-visible .product-image-primary {
        opacity: 0;
      }

      .product-link.has-alternate:hover .product-image-alt,
      .product-link.has-alternate:focus-visible .product-image-alt {
        opacity: 1;
      }

      @media (prefers-reduced-motion: reduce) {
        .product-link.all-products .product-image,
        .product-link.has-alternate .product-image-primary,
        .product-link.has-alternate .product-image-alt {
          transition: none;
        }
      }
    `,
  ],
})
export class StoreProductGridComponent {
  private readonly productService = inject(ProductService);
  readonly products = input.required<Product[]>();
  readonly showAlternateImage = input(false);

  protected imageUrl(product: Product, index = 0): string | null {
    const image = product.images[index];
    return image ? this.productService.imageUrl(image.id) : null;
  }
}
