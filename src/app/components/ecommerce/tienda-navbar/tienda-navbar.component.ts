import {
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  computed,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { CurrencyPipe, DOCUMENT } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideAlertCircle,
  lucideLogIn,
  lucideMinus,
  lucidePlus,
  lucideRefreshCw,
  lucideShoppingBag,
  lucideTrash2,
  lucideUser,
} from '@ng-icons/lucide';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmSheet, HlmSheetImports } from '@spartan-ng/helm/sheet';
import { finalize } from 'rxjs';
import { CatalogService } from '../../../core/services/catalog.service';
import { SubCategory } from '../../../core/models/subcategoy.model';
import { SubCategoryService } from '../../../core/services/sub-category.service';
import { CartService } from '../../../core/services/cart.service';
import { AuthService } from '../../../core/services/auth.service';
import { OrderService } from '../../../core/services/order.service';
import { ProductService } from '../../../core/services/product.service';
import { OrderPreviewResponse, PreviewLine } from '../../../core/models/order/order-preview.model';

@Component({
  imports: [CurrencyPipe, RouterLink, NgIcon, HlmButtonImports, HlmSheetImports],
  providers: [
    provideIcons({
      lucideAlertCircle,
      lucideLogIn,
      lucideMinus,
      lucidePlus,
      lucideRefreshCw,
      lucideShoppingBag,
      lucideTrash2,
      lucideUser,
    }),
  ],
  selector: 'app-tienda-navbar',
  templateUrl: './tienda-navbar.component.html',
  host: {
    '(window:scroll)': 'actualizarScroll()',
  },
})
export class TiendaNavbarComponent {
  private readonly catalogService = inject(CatalogService);
  private readonly subCategoryService = inject(SubCategoryService);
  private readonly document = inject(DOCUMENT);
  private readonly destroyRef = inject(DestroyRef);
  private readonly router = inject(Router);
  private readonly header = viewChild.required<ElementRef<HTMLElement>>('header');
  private readonly cartSheet = viewChild<HlmSheet>('cartSheet');
  private readonly cartService = inject(CartService);
  private readonly authService = inject(AuthService);
  private readonly orderService = inject(OrderService);
  private readonly productService = inject(ProductService);

  // ── Estado reactivo del carrito y usuario (Signals directos) ─────────
  protected readonly itemsCart = this.cartService.items;
  protected readonly totalItemsCart = this.cartService.totalCount;
  protected readonly isCartEmpty = this.cartService.isEmpty;
  protected readonly estimatedTotal = this.cartService.estimatedTotal;
  protected readonly autenticado = computed(() => this.authService.currentUser() !== null);

  // ── Estado de previsualización del backend (/api/orders/preview) ─────
  protected readonly preview = signal<OrderPreviewResponse | null>(null);
  protected readonly loadingPreview = signal(false);
  protected readonly previewError = signal<string | null>(null);

  /** Total oficial devuelto por el backend, o el estimado local mientras carga. */
  protected readonly displayTotal = computed(
    () => this.preview()?.total ?? this.estimatedTotal(),
  );

  /** Indica si el carrito está listo y validado para pasar al checkout. */
  protected readonly canProceedToCheckout = computed(() => {
    if (this.isCartEmpty() || this.loadingPreview()) return false;
    const currentPreview = this.preview();
    return currentPreview ? currentPreview.valid : true;
  });

  // ── Catálogo del navbar ──────────────────────────────────────────────
  protected readonly categorias = this.catalogService.categories;
  protected readonly categoriaAbierta = signal<number | null>(null);
  protected readonly subcategoriasPorCategoria = signal<Record<number, SubCategory[]>>({});
  protected readonly cargandoSubcategorias = signal<number[]>([]);
  protected readonly errorSubcategorias = signal<number[]>([]);
  private readonly categoriasCargadas = signal<number[]>([]);

  /** Ruta actual es el home de la tienda. La calcula el layout y se reutiliza en el paso 2. */
  readonly isHome = input(false);

  /** La pagina ya se desplazo lo suficiente como para dejar de ser transparente. */
  protected readonly scrolled = signal(false);

  /** Fondo del header: degradado sutil en el home sin scroll, negro solido en el resto de casos. */
  protected readonly headerClasses = computed(() =>
    this.isHome() && !this.scrolled()
      ? 'bg-gradient-to-b from-black/60 to-transparent'
      : 'bg-black',
  );

  constructor() {
    this.catalogService.loadCategories();
    this.publicarAltoDelHeader();
    afterNextRender(() => this.actualizarScroll());
  }

  // ── Métodos del Carrito y Validación con Backend (Paso 5 y 6) ────────

  protected onCartSheetStateChange(state: 'open' | 'closed'): void {
    if (state === 'open') {
      this.refreshCartPreview();
    }
  }

  protected refreshCartPreview(): void {
    const payloads = this.cartService.orderItemPayloads();
    if (payloads.length === 0) {
      this.preview.set(null);
      this.previewError.set(null);
      return;
    }

    this.loadingPreview.set(true);
    this.previewError.set(null);

    this.orderService
      .previewOrder({ orderItems: payloads })
      .pipe(finalize(() => this.loadingPreview.set(false)))
      .subscribe({
        next: (response) => {
          this.preview.set(response);
          this.cartService.syncWithPreview(response);
        },
        error: () => {
          this.previewError.set('No se pudo verificar el stock en tiempo real.');
        },
      });
  }

  protected getPreviewLine(variantId: number): PreviewLine | undefined {
    return this.preview()?.items.find((line) => line.variantId === variantId);
  }

  protected changeItemQuantity(variantId: number, currentQuantity: number, delta: number): void {
    const nextQuantity = currentQuantity + delta;
    this.cartService.updateQuantity(variantId, nextQuantity);
    this.refreshCartPreview();
  }

  protected adjustToAvailableStock(variantId: number, availableStock: number): void {
    if (availableStock <= 0) {
      this.removeCartItem(variantId);
      return;
    }
    this.cartService.updateQuantity(variantId, availableStock);
    this.refreshCartPreview();
  }

  protected removeCartItem(variantId: number): void {
    this.cartService.removeItem(variantId);
    this.refreshCartPreview();
  }

  protected clearCart(): void {
    this.cartService.clear();
    this.preview.set(null);
    this.previewError.set(null);
  }

  protected imageUrl(imageId: number): string {
    return this.productService.imageUrl(imageId);
  }

  protected proceedToCheckout(): void {
    if (!this.canProceedToCheckout()) return;
    this.cartSheet()?.close();
    void this.router.navigate(['/checkout']);
  }

  // ── Métodos de Navegación y Subcategorías ────────────────────────────

  protected actualizarScroll(): void {
    this.scrolled.set((this.document.defaultView?.scrollY ?? 0) > 20);
  }

  protected subcategoriasDe(
    categoryId: number,
    subcategoriasIncluidas?: SubCategory[] | null,
  ): SubCategory[] {
    return subcategoriasIncluidas?.length
      ? subcategoriasIncluidas
      : (this.subcategoriasPorCategoria()[categoryId] ?? []);
  }

  protected mostrarCategoria(categoryId: number, subcategorias?: SubCategory[] | null): void {
    this.categoriaAbierta.set(categoryId);
    this.cargarSubcategorias(categoryId, subcategorias);
  }

  protected ocultarCategoria(categoryId: number): void {
    if (this.categoriaAbierta() === categoryId) {
      this.categoriaAbierta.set(null);
    }
  }

  protected ocultarSiPierdeFoco(event: FocusEvent, categoryId: number): void {
    const current = event.currentTarget;
    const next = event.relatedTarget;
    if (current instanceof HTMLElement && next instanceof Node && current.contains(next)) {
      return;
    }
    this.ocultarCategoria(categoryId);
  }

  protected cargarSubcategorias(
    categoryId: number,
    subcategoriasIncluidas?: SubCategory[] | null,
  ): void {
    if (
      subcategoriasIncluidas?.length ||
      this.categoriasCargadas().includes(categoryId) ||
      this.cargandoSubcategorias().includes(categoryId)
    ) {
      return;
    }

    this.cargandoSubcategorias.update((ids) => [...ids, categoryId]);
    this.errorSubcategorias.update((ids) => ids.filter((id) => id !== categoryId));
    this.subCategoryService.getAllSubByCategoryId(categoryId).subscribe({
      next: (subcategorias) => {
        this.subcategoriasPorCategoria.update((current) => ({
          ...current,
          [categoryId]: subcategorias,
        }));
        this.categoriasCargadas.update((ids) => [...ids, categoryId]);
        this.cargandoSubcategorias.update((ids) => ids.filter((id) => id !== categoryId));
      },
      error: () => {
        this.errorSubcategorias.update((ids) => [...ids, categoryId]);
        this.cargandoSubcategorias.update((ids) => ids.filter((id) => id !== categoryId));
      },
    });
  }

  /**
   * Expone el alto real del header como variable CSS (--header-height) para que el layout
   * y el banner reserven exactamente ese espacio, aunque el navbar cambie de alto al
   * envolver las categorías en pantallas estrechas.
   */
  private publicarAltoDelHeader(): void {
    afterNextRender(() => {
      const element = this.header().nativeElement;
      const root = this.document.documentElement;
      const syncHeight = (): void => {
        root.style.setProperty('--header-height', `${Math.round(element.offsetHeight)}px`);
      };

      syncHeight();
      const observer = new ResizeObserver(syncHeight);
      observer.observe(element);

      this.destroyRef.onDestroy(() => {
        observer.disconnect();
        root.style.removeProperty('--header-height');
      });
    });
  }
}
