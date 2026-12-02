import { CurrencyPipe } from '@angular/common';
import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideArrowLeft, lucideChevronDown, lucideMinus, lucidePlus } from '@ng-icons/lucide';
import { HlmButton } from '@spartan-ng/helm/button';
import { finalize } from 'rxjs';
import { ProductDetail } from '../../../core/models/product-detail.model';
import { ProductService } from '../../../core/services/product.service';
import { CartService } from '../../../core/services/cart.service';
import { CartItem } from '../../../core/models/order/cart.model';
import { NotificationService } from '../../../core/services/notification.service';

@Component({
  imports: [CurrencyPipe, RouterLink, NgIcon, HlmButton],
  providers: [provideIcons({ lucideArrowLeft, lucideChevronDown, lucideMinus, lucidePlus })],
  selector: 'app-store-product-detail',
  styles: ``,
  templateUrl: './store-product-detail.component.html',
})
export class StoreProductDetailComponent {
  private readonly activatedRoute = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly productService = inject(ProductService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly cartService = inject(CartService);
  private readonly notifyService = inject(NotificationService);

  protected readonly productDetail = signal<ProductDetail | null>(null);
  protected readonly loading = signal(false);
  protected readonly error = signal<string | null>(null);

  // ── Estado visual nuevo (solo presentación) ──────────────────────────
  private readonly variants = computed(() => this.productDetail()?.variants ?? []);

  /** Colores con al menos una variante, sin duplicados. */
  protected readonly colors = computed(() => {
    const all = this.variants().map((v) => v.color);
    return all.filter((c, i) => all.findIndex((x) => x.id === c.id) === i);
  });

  /** Primera variante con stock disponible; si ninguna lo tiene, la primera. */
  private readonly defaultVariant = computed(
    () => this.variants().find((v) => v.availableStock > 0) ?? this.variants()[0] ?? null,
  );

  private readonly selectedColorId = signal<number | null>(null);
  private readonly selectedSizeId = signal<number | null>(null);
  protected readonly quantity = signal(1);

  protected readonly activeColorId = computed(() => {
    const chosen = this.selectedColorId();
    if (chosen !== null && this.colors().some((c) => c.id === chosen)) {
      return chosen;
    }
    return this.defaultVariant()?.color.id ?? null;
  });

  protected readonly activeColor = computed(
    () => this.colors().find((c) => c.id === this.activeColorId()) ?? null,
  );

  protected readonly sizesForColor = computed(() =>
    this.variants().filter((v) => v.color.id === this.activeColorId()),
  );

  protected readonly activeSizeId = computed(() => {
    const sizes = this.sizesForColor();
    const chosen = this.selectedSizeId();
    if (chosen !== null && sizes.some((v) => v.size.id === chosen)) {
      return chosen;
    }
    return (sizes.find((v) => v.availableStock > 0) ?? sizes[0])?.size.id ?? null;
  });

  protected readonly activeSize = computed(
    () => this.sizesForColor().find((v) => v.size.id === this.activeSizeId())?.size ?? null,
  );

  protected readonly selectedVariant = computed(
    () => this.sizesForColor().find((v) => v.size.id === this.activeSizeId()) ?? null,
  );

  /** Máximo de unidades = stock disponible de la variante elegida. */
  protected readonly maxQuantity = computed(() => this.selectedVariant()?.availableStock ?? 0);

  protected readonly hasStock = computed(() => this.maxQuantity() > 0);

  protected readonly isSoldOut = computed(() => {
    const all = this.variants();
    return all.length === 0 || all.every((v) => v.availableStock <= 0);
  });

  protected readonly stockLabel = computed(() => {
    const available = this.maxQuantity();
    if (available <= 0) {
      return 'Agotado';
    }
    return available === 1 ? '1 disponible' : `${available} disponibles`;
  });

  /** Una sola imagen ocupa las dos columnas de la galería en pantallas medianas. */
  protected readonly galleryImageClass = computed(() =>
    this.productDetail()?.images.length === 1
      ? 'aspect-[3/4] w-full bg-stone-100 object-cover md:col-span-2'
      : 'aspect-[3/4] w-full bg-stone-100 object-cover',
  );

  protected selectColor(colorId: number): void {
    this.selectedColorId.set(colorId);
    this.selectedSizeId.set(null);
    this.quantity.set(1);
  }

  protected selectSize(sizeId: number): void {
    this.selectedSizeId.set(sizeId);
    this.quantity.set(1);
  }

  protected onSizeChange(event: Event): void {
    const value = Number((event.target as HTMLSelectElement).value);
    if (Number.isInteger(value) && value > 0) {
      this.selectSize(value);
    }
  }

  /** Navegación con flechas dentro del radiogroup de colores. */
  protected onColorKeydown(event: KeyboardEvent, index: number): void {
    const isNext = event.key === 'ArrowRight' || event.key === 'ArrowDown';
    const isPrevious = event.key === 'ArrowLeft' || event.key === 'ArrowUp';
    if (!isNext && !isPrevious) {
      return;
    }

    const list = this.colors();
    if (list.length === 0) {
      return;
    }

    event.preventDefault();
    const nextIndex = (index + (isNext ? 1 : -1) + list.length) % list.length;
    this.selectColor(list[nextIndex].id);

    if (event.currentTarget instanceof HTMLElement) {
      const radios =
        event.currentTarget.parentElement?.querySelectorAll<HTMLElement>('[role="radio"]');
      radios?.[nextIndex]?.focus();
    }
  }

  protected changeQuantity(delta: number): void {
    this.quantity.update((q) => Math.min(Math.max(1, q + delta), Math.max(1, this.maxQuantity())));
  }
  // ─────────────────────────────────────────────────────────────────────

  ngOnInit(): void {
    this.activatedRoute.paramMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((param) => {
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

  protected addToCart(notify = true): boolean {
    const product = this.productDetail();
    const variant = this.selectedVariant();

    if (!product || !variant || !this.hasStock()) {
      return false;
    }

    const cartItem: CartItem = {
      variantId: variant.id,
      productId: product.id,
      productName: product.name,
      colorName: variant.color.name,
      sizeName: variant.size.name,
      unitPrice: product.price,
      quantity: this.quantity(),
      maxStock: variant.availableStock,
      imageId: product.images[0]?.id ?? null,
    };

    const added = this.cartService.addItem(cartItem);
    if (added && notify) {
      this.notifyService.addedToCart(product.name);
    }
    return added;
  }

  protected buyNow(): void {
    if (this.addToCart(false)) {
      void this.router.navigate(['/checkout']);
    }
  }
}
