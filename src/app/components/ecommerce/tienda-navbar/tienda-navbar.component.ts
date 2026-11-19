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
import { DOCUMENT } from '@angular/common';
import { RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideLogIn, lucideShoppingBag, lucideUser } from '@ng-icons/lucide';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { CatalogService } from '../../../core/services/catalog.service.js';
import { SubCategory } from '../../../core/models/subcategoy.model';
import { SubCategoryService } from '../../../core/services/sub-category.service';

@Component({
  imports: [RouterLink, NgIcon, HlmButtonImports],
  providers: [provideIcons({ lucideLogIn, lucideShoppingBag, lucideUser })],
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
  private readonly header = viewChild.required<ElementRef<HTMLElement>>('header');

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
