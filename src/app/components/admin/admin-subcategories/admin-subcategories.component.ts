import { Component, ElementRef, inject, signal, viewChild } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { SubCategoryService } from '../../../core/services/sub-category.service';
import { SubCategory } from '../../../core/models/subcategoy.model';
import {
  HlmDropdownMenu,
  HlmDropdownMenuImports,
  HlmDropdownMenuSeparator,
} from '@spartan-ng/helm/dropdown-menu';
import { HlmTableImports } from '@spartan-ng/helm/table';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { HlmFieldImports } from '@spartan-ng/helm/field';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { HlmSeparatorImports } from '@spartan-ng/helm/separator';
import { lucideArrowLeft, lucideMoreHorizontal, lucidePlus, lucideRows2, lucideSave } from '@ng-icons/lucide';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { NotificationService } from '../../../core/services/notification.service';
import { ConfirmDialogService } from '../../../shared/components/confirm-dialog/confirm-dialog.service';

@Component({
  imports: [
    HlmDropdownMenu,
    HlmDropdownMenuSeparator,
    HlmTableImports,
    HlmDropdownMenuImports,
    NgIcon,
    HlmButtonImports,
    HlmCardImports,
    HlmFieldImports,
    HlmInputImports,
    HlmSeparatorImports,
    ReactiveFormsModule,
    RouterLink
],
  providers: [provideIcons({ lucideMoreHorizontal, lucidePlus, lucideSave, lucideArrowLeft })],
  selector: 'app-admin-subcategories',
  styles: ``,
  templateUrl: './admin-subcategories.component.html',
})
export class AdminSubcategoriesComponent {
  private readonly router = inject(ActivatedRoute);
  private readonly subcategoryService = inject(SubCategoryService);
  private readonly fb = inject(FormBuilder);
  private readonly notificationService = inject(NotificationService);
  private readonly confirmMesage = inject(ConfirmDialogService);

  private readonly subcategoryFormCard = viewChild<ElementRef<HTMLElement>>('subcategoryFormCard');

  protected categoryId!: number;
  protected readonly subcategories = signal<SubCategory[]>([]);
  protected readonly editingId = signal<number | null>(null);
  protected readonly loading = signal(false);
  protected readonly error = signal<string | null>(null);

  ngOnInit() {
    this.router.paramMap.subscribe((param) => {
      const categoryIdParam = param.get('categoryId');
      const categoryId = Number(categoryIdParam);

      if (Number.isInteger(categoryId) && categoryId > 0) {
        this.categoryId = categoryId;
        this.getAllByCategoryId(this.categoryId);
        return;
      }

      this.subcategories.set([]);
      this.error.set('La categoría indicada no es válida');
    });
  }

  protected readonly subCatForm = this.fb.nonNullable.group({
    name: ['', Validators.required],
  });

  // obtener todas las subcategorias de la categoria indicada
  protected getAllByCategoryId(catId: number): void {
    this.loading.set(true);
    this.error.set(null);

    this.subcategoryService.getAllSubByCategoryId(catId).subscribe({
      next: (data) => {
        this.subcategories.set(data);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.error.set('Error al cargar subcategorias');
      },
    });
  }

  // crear una subcategoria a la categoria indicada
  protected createSubCategory(catId: number): void {
    if (this.subCatForm.invalid) {
      this.subCatForm.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    this.error.set(null);

    this.subcategoryService.createSubCategory(catId, this.subCatForm.getRawValue()).subscribe({
      next: (newSub) => {
        this.subcategories.update((current) => [...current, newSub]);
        this.loading.set(false);
        this.subCatForm.reset();
        this.notificationService.created('subcategoria');
      },
      error: () => {
        this.loading.set(false);
        this.error.set('Error al crear subcategoria');
        this.notificationService.error(
          'No se pudo registrar la subcategoria a la categoria indicada',
        );
      },
    });
  }

  //preparar formulario para edicion
  protected editSubcategory(sub: SubCategory): void {
    this.error.set(null);
    this.editingId.set(sub.id);
    this.subCatForm.patchValue({
      name: sub.name,
    });
    this.subcategoryFormCard()?.nativeElement.scrollIntoView({
      behavior: 'smooth',
      block: 'start'
    });
  }

  // limpiar formulario
  protected resetForm(): void {
    this.subCatForm.reset();
    this.editingId.set(null);
    this.error.set(null);
  }

  //editar subcategoria
  protected updateSubcategory(catId: number): void {
    const id = this.editingId();
    if (id === null) return;

    if (this.subCatForm.invalid) {
      this.subCatForm.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    this.error.set(null);

    this.subcategoryService.updateSubCategory(catId, id, this.subCatForm.getRawValue()).subscribe({
      next: (updateSub) => {
        this.subcategories.update((current) => current.map((c) => (c.id === id ? updateSub : c)));
        this.subCatForm.reset();
        this.editingId.set(null);
        this.loading.set(false);
        this.notificationService.updated('subcategoria');
      },
      error: () => {
        this.error.set('Error al actualizar subcategoria');
        this.loading.set(false);
        this.notificationService.error('No se pudo actualizar la subcategoria');
      },
    });
  }

  protected async deleteSubcategory(subId: number): Promise<void> {
    const catId = this.categoryId;
    const subcategoria = this.subcategories().find((c) => c.id === subId);
    if (!subcategoria) return;

    const confirmed = await this.confirmMesage.confirm({
      title: 'Eliminar subcategoria',
      description: `¿Estas seguro de eliminar ${subcategoria.name}?`,
      confirmLabel: 'Eliminar',
      cancelLabel: 'Cancelar',
    });

    if (!confirmed) return;

    this.loading.set(true);
    this.error.set(null);

    this.subcategoryService.deleteSubCategory(catId, subId).subscribe({
      next: () => {
        this.subcategories.update((currente) => currente.filter((s) => s.id !== subId));
        this.loading.set(false);
        this.notificationService.deleted('subcategoria');
      },
      error: () => {
        this.error.set('Error al eliminar subcategoria');
        this.loading.set(false);
        this.notificationService.error('No se pudo eliminar la subcategoria');
      },
    });
  }

  protected onSubmit(): void {
    if (!Number.isInteger(this.categoryId) || this.categoryId <= 0) {
      this.error.set('La categoría indicada no es válida');
      return;
    }
    if (this.editingId() !== null) {
      this.updateSubcategory(this.categoryId);
    } else {
      this.createSubCategory(this.categoryId);
    }
  }
}
