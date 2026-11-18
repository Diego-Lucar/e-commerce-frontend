import { CurrencyPipe } from '@angular/common';
import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { ProductDetail } from '../../../core/models/product-detail.model';
import { ProductService } from '../../../core/services/product.service';

@Component({
  imports: [CurrencyPipe, RouterLink],
  selector: 'app-store-product-detail',
  styles: ``,
  templateUrl: './store-product-detail.component.html',
})
export class StoreProductDetailComponent {
  private readonly activatedRoute = inject(ActivatedRoute);
  private readonly productService = inject(ProductService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly productDetail = signal<ProductDetail | null>(null);
  protected readonly loading = signal(false);
  protected readonly error = signal<string | null>(null);

  ngOnInit(): void {
    this.activatedRoute.paramMap
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((param) => {
        const productIdParam = param.get('productId');
        const productId = Number(productIdParam);

        if (productIdParam !== null && Number.isInteger(productId) && productId > 0) {
          this.loadProductDetail(productId);
          return;
        }

        this.productDetail.set(null);
        this.error.set('El ID del producto no es válido.');
      });
  }

  protected loadProductDetail(productId: number): void {
    this.loading.set(true);
    this.error.set(null);
    this.productDetail.set(null);

    this.productService
      .getDetail(productId)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (data) => this.productDetail.set(data),
        error: () => this.error.set('Error al cargar el detalle del producto'),
      });
  }

  protected imageUrl(imageId: number): string {
    return this.productService.imageUrl(imageId);
  }
}
