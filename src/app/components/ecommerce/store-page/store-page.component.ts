import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { map } from 'rxjs';
import { CatalogService } from '../../../core/services/catalog.service';
import { ProductService } from '../../../core/services/product.service';
import { Product } from '../../../core/models/product.model';
import { StoreBannerComponent } from '../store-banner/store-banner.component';
import { StoreProductGridComponent } from '../store-product-grid/store-product-grid.component';

@Component({
  selector: 'app-store-page',
  imports: [RouterLink, StoreBannerComponent, StoreProductGridComponent],
  templateUrl: './store-page.component.html',
})
export class StorePageComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly catalog = inject(CatalogService);
  private readonly productService = inject(ProductService);
  protected readonly categories = this.catalog.categories;
  protected readonly products = signal<Product[]>([]);
  protected readonly loadingProducts = signal(false);
  protected readonly productError = signal<string | null>(null);
  private readonly categoryId = toSignal(
    this.route.paramMap.pipe(
      map((params) => {
        const id = params.get('categoryId');
        return id === null ? Number.NaN : Number(id);
      }),
    ),
    {
      initialValue: this.route.snapshot.paramMap.get('categoryId')
        ? Number(this.route.snapshot.paramMap.get('categoryId'))
        : Number.NaN,
    },
  );
  private readonly subcategoryId = toSignal(
    this.route.queryParamMap.pipe(
      map((params) => {
        const id = params.get('subcategoria');
        return id === null ? Number.NaN : Number(id);
      }),
    ),
    {
      initialValue: this.route.snapshot.queryParamMap.get('subcategoria')
        ? Number(this.route.snapshot.queryParamMap.get('subcategoria'))
        : Number.NaN,
    },
  );
  protected readonly selectedCategory = computed(() =>
    this.categories().find((category) => category.id === this.categoryId()),
  );
  protected readonly categoryProducts = computed(() => {
    const categoryId = this.categoryId();
    const subcategoryId = this.subcategoryId();
    return this.products().filter(
      (product) =>
        (!Number.isFinite(categoryId) || product.categoryInfo.id === categoryId) &&
        (!Number.isFinite(subcategoryId) || product.subCategory?.id === subcategoryId),
    );
  });
  protected readonly productsByCategory = computed(() => {
    const grouped = new Map<number, Product[]>();
    for (const product of this.products()) {
      const items = grouped.get(product.categoryInfo.id) ?? [];
      items.push(product);
      grouped.set(product.categoryInfo.id, items);
    }
    return grouped;
  });

  constructor() {
    this.loadingProducts.set(true);
    this.productService.getAll().subscribe({
      next: (products) => {
        this.products.set(products);
        this.loadingProducts.set(false);
      },
      error: () => {
        this.productError.set('No se pudieron cargar los productos.');
        this.loadingProducts.set(false);
      },
    });
  }
}
