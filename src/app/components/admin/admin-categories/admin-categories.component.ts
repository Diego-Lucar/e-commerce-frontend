import { ChangeDetectionStrategy, Component, inject, signal, viewChild } from '@angular/core';
import {
  FormArray,
  FormBuilder,
  FormControl,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { CategoryService } from '../../../core/services/category.service';
import { NotificationService } from '../../../core/services/notification.service';
import { ConfirmDialogService } from '../../../shared/components/confirm-dialog/confirm-dialog.service';
import {
  Category,
  CategoryPayload,
  CategoryUpdatePayload,
} from '../../../core/models/category.model';
import {
  HlmTableContainer,
  HlmTable,
  HlmTHead,
  HlmTr,
  HlmTh,
  HlmTBody,
  HlmTd,
} from '@spartan-ng/helm/table';
import { HlmButton } from '@spartan-ng/helm/button';
import { HlmDropdownMenuImports } from '@spartan-ng/helm/dropdown-menu';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { HlmFieldImports } from '@spartan-ng/helm/field';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { HlmSeparatorImports } from '@spartan-ng/helm/separator';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideFolderTree,
  lucideLayers,
  lucideMoreHorizontal,
  lucidePencil,
  lucidePlus,
  lucideSave,
  lucideTrash2,
  lucideTrendingUp,
} from '@ng-icons/lucide';
import { HlmBadge } from '@spartan-ng/helm/badge';
import { HlmSheet, HlmSheetImports } from '@spartan-ng/helm/sheet';
import { SubCategory, SubCategoryPayload } from '../../../core/models/subcategoy.model';
import { Router } from '@angular/router';
import { DashboardService } from '../../../core/services/dashboard.service';

@Component({
  imports: [
    ReactiveFormsModule,
    HlmTableContainer,
    HlmTable,
    HlmTHead,
    HlmTr,
    HlmTh,
    HlmTBody,
    HlmTd,
    HlmButton,
    HlmDropdownMenuImports,
    HlmCardImports,
    HlmFieldImports,
    HlmInputImports,
    HlmSeparatorImports,
    NgIcon,
    HlmBadge,
    HlmSheetImports,
  ],
  selector: 'app-admin-categories',
  providers: [
    provideIcons({
      lucideFolderTree,
      lucideLayers,
      lucideMoreHorizontal,
      lucidePencil,
      lucidePlus,
      lucideTrash2,
      lucideSave,
      lucideTrendingUp,
    }),
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: ``,
  templateUrl: './admin-categories.component.html',
})
export class AdminCategoriesComponent {
  private readonly fb = inject(FormBuilder);
  private readonly categoryService = inject(CategoryService);
  private readonly notificationService = inject(NotificationService);
  private readonly confirmDialog = inject(ConfirmDialogService);
  private readonly router = inject(Router);
  private readonly dashboardService = inject(DashboardService);

  protected readonly categories = signal<Category[]>([]);
  protected readonly summaryData = this.dashboardService.summaryData;
  protected readonly summaryLoading = this.dashboardService.loading;
  protected readonly summaryError = this.dashboardService.error;
  protected readonly selectedCategory = signal<Category | null>(null);
  protected readonly categoryEditingId = signal<number | null>(null);
  protected readonly loading = signal(false);
  protected readonly error = signal<string | null>(null);

  protected goToSubcategories(category: Category): void {
    this.router.navigate(['/dashboard/categorias', category.id, 'subcategorias']);
  }

  ngOnInit() {
    this.loadCategories();
    this.dashboardService.loadSummaryDates();
  }

  // Declarar FormArray para manejar una lista dinamica de controles
  // tipado estricto para indicar que el arreglo solo contendra controles de tipo string
  protected readonly subCategoriesForm: FormArray<FormControl<string>> = this.fb.array<
    FormControl<string>
  >([]);

  protected readonly categoryForm = this.fb.nonNullable.group({
    name: ['', [Validators.required]],
    subCategories: this.subCategoriesForm,
  });

  /**
   * Cada vez que se ejecuta Agregar (line 40-50 .html)
   * se crea un nuevo control de tipo texto, se le asigna
   * la validacion required, y lo inserta al final del FormArray.
   * @returns nuevo campo de entrada para ingresar subcategoria
   */
  protected addSubCategory(): void {
    this.subCategoriesForm.push(this.fb.nonNullable.control('', Validators.required));
  }

  /**
   * Elimina una subcategoria especifica del arreglo
   * basandose en la posicion
   * @param index posicion
   */
  protected removeSubCategory(index: number): void {
    this.subCategoriesForm.removeAt(index);
  }

  /**
   * getter para retornar la lista de controles internos
   * del FormArray
   */
  protected get subCategoryControls(): FormControl<string>[] {
    return this.subCategoriesForm.controls;
  }

  //*METODOS DE LECTURA PARA CATEGORIA Y SUBCATEGORIAS
  protected loadCategories(): void {
    this.loading.set(true);
    this.error.set(null);

    this.categoryService.getAllCategories().subscribe({
      next: (data) => {
        this.categories.set(data);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Error al cargar categorías');
        this.loading.set(false);
      },
    });
  }

  //CREAR UNA CATEGORIA CON SUS SUBCATEGORIAS OPCIONALES
  protected createCategory(): void {
    if (this.categoryForm.invalid) {
      this.categoryForm.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    this.error.set(null);
    // obtener valores del formulario
    const { name, subCategories } = this.categoryForm.getRawValue();
    // limpiar y filtrar subcategorias
    const subCategoryPayloads: SubCategoryPayload[] = subCategories
      // aplicar trim a cada texto de subcategoria
      .map((subCategoryName) => subCategoryName.trim())
      // Elimina las cadenas vacias
      .filter((subCategoryName) => subCategoryName.length > 0)
      // transaforma cada texto limpio en un objeto con la estructura
      // que el backend espera recibir
      .map((subCategoryName) => ({ name: subCategoryName }));

    // payload final para consumir el api
    const payload: CategoryPayload = {
      name: name.trim(),
      subCategories: subCategoryPayloads.length > 0 ? subCategoryPayloads : null,
    };

    this.categoryService.createCategory(payload).subscribe({
      next: (newCategory) => {
        this.categories.update((current) => [...current, newCategory]);
        this.dashboardService.loadSummaryDates();
        this.resetCategoryForm();
        this.loading.set(false);
        this.notificationService.created('registro de categoría');
      },
      error: () => {
        this.error.set('Error al crear categoría');
        this.loading.set(false);
        this.notificationService.error('No se pudo registrar la categoría');
      },
    });
  }

  // preparar formulario de categoria para edicion
  protected editCategory(category: Category): void {
    this.error.set(null);
    this.categoryEditingId.set(category.id);
    this.categoryForm.controls.name.setValue(category.name);
    this.subCategoriesForm.clear();
  }

  //LIMPIAR EL FORMULARIO DE CATEGORIA
  protected resetCategoryForm(): void {
    this.categoryForm.reset();
    this.subCategoriesForm.clear();
    this.categoryEditingId.set(null);
    this.error.set(null);
  }

  // editar nombre de la categoria
  protected updateCategory(): void {
    const id = this.categoryEditingId();
    if (id === null) {
      return;
    }

    if (this.categoryForm.controls.name.invalid) {
      this.categoryForm.controls.name.markAsTouched();
      return;
    }

    this.loading.set(true);
    this.error.set(null);

    const payload: CategoryUpdatePayload = {
      name: this.categoryForm.controls.name.value.trim(),
    };

    this.categoryService.updateCategory(id, payload).subscribe({
      next: (updatedCategory) => {
        this.categories.update((current) =>
          current.map((category) =>
            category.id === id ? { ...category, name: updatedCategory.name } : category,
          ),
        );
        this.selectedCategory.update((category) =>
          category?.id === id ? { ...category, name: updatedCategory.name } : category,
        );
        this.dashboardService.loadSummaryDates();
        this.resetCategoryForm();
        this.loading.set(false);
        this.notificationService.updated('registro de categoría');
      },
      error: () => {
        this.error.set('Error al actualizar categoría');
        this.loading.set(false);
        this.notificationService.error('No se pudo actualizar la categoría');
      },
    });
  }

  //eliminar categoria
  protected async deleteCategory(category: Category): Promise<void> {
    const confirmed = await this.confirmDialog.confirm({
      title: 'Eliminar categoria',
      description: `¿Estas seguro de eliminar la categoria "${category.name}"?, se borraran todos los productos relacionados a esta categoria`,
      confirmLabel: 'Eliminar',
      cancelLabel: 'Cancelar',
    });

    if (!confirmed) return;

    this.loading.set(true);
    this.error.set(null);

    this.categoryService.deleteCategory(category.id).subscribe({
      next: () => {
        this.categories.update((current) => current.filter((c) => c.id !== category.id));
        this.dashboardService.loadSummaryDates();
        this.loading.set(false);
        this.notificationService.deleted('categoria');
      },
      error: () => {
        this.error.set('Error al eliminar categoria');
        this.loading.set(false);
        this.notificationService.error('No se pudo eliminar la categoria');
      },
    });
  }

  protected onSubmit(): void {
    if (this.loading()) {
      return;
    }

    if (this.categoryEditingId() !== null) {
      this.updateCategory();
      return;
    }
    this.createCategory();
  }
}
