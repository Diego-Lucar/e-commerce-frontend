import { inject, Injectable, signal } from '@angular/core';
import { CategoryService } from './category.service';
import { SubCategoryService } from './sub-category.service';
import { Category } from '../models/category.model';
import { SubCategory } from '../models/subcategoy.model';
import { ColorService } from './color.service';
import { SizeService } from './size.service';
import { Color } from '../models/color.model';
import { Size } from '../models/size.model';

@Injectable({
  providedIn: 'root',
})
export class CatalogService {
  private readonly categoryService = inject(CategoryService);
  private readonly subCategoryService = inject(SubCategoryService);
  private readonly colorService = inject(ColorService);
  private readonly sizeService = inject(SizeService);

  readonly categories = signal<Category[]>([]);
  readonly subCategories = signal<SubCategory[]>([]);
  readonly colors = signal<Color[]>([]);
  readonly sizes = signal<Size[]>([]);
  readonly loadingCategories = signal(false);
  readonly loadingSubCategories = signal(false);
  readonly errorCategories = signal<string | null>(null);
  readonly errorSubCategories = signal<string | null>(null);

  loadCategories(): void {
    this.loadingCategories.set(true);
    this.errorCategories.set(null);
    this.categoryService.getAllCategories().subscribe({
      next: (data) => {
        this.categories.set(data);
        this.loadingCategories.set(false);
      },
      error: () => {
        this.loadingCategories.set(false);
        this.errorCategories.set('Error al cargar las categorías');
      },
    });
  }

  loadSubCategoriesByCategory(categoryId: number): void {
    this.loadingSubCategories.set(true);
    this.errorSubCategories.set(null);
    this.subCategoryService.getAllSubByCategoryId(categoryId).subscribe({
      next: (data) => {
        this.subCategories.set(data);
        this.loadingSubCategories.set(false);
      },
      error: () => {
        this.loadingSubCategories.set(false);
        this.errorSubCategories.set('Error al cargar las subcategorías');
      },
    });
  }

  loadColors(): void {
    this.colorService.getAll().subscribe({
      next: (data) => {
        this.colors.set(data);
      },
    });
  }

  loadSizes(): void {
    this.sizeService.getAll().subscribe({
      next: (data) => {
        this.sizes.set(data);
      },
    });
  }

  clearSubCategories(): void {
    this.subCategories.set([]);
  }
}
