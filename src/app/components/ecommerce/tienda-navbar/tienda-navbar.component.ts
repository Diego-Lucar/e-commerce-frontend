import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CatalogService } from '../../../core/services/catalog.service.js';
import { SubCategory } from '../../../core/models/subcategoy.model';
import { SubCategoryService } from '../../../core/services/sub-category.service';

@Component({
  imports: [RouterLink],
  selector: 'app-tienda-navbar',
  templateUrl: './tienda-navbar.component.html',
})
export class TiendaNavbarComponent {
  private readonly catalogService = inject(CatalogService);
  private readonly subCategoryService = inject(SubCategoryService);

  protected readonly categorias = this.catalogService.categories;
  protected readonly categoriaAbierta = signal<number | null>(null);
  protected readonly subcategoriasPorCategoria = signal<Record<number, SubCategory[]>>({});
  protected readonly cargandoSubcategorias = signal<number[]>([]);
  protected readonly errorSubcategorias = signal<number[]>([]);
  private readonly categoriasCargadas = signal<number[]>([]);

  constructor() {
    this.catalogService.loadCategories();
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
}
