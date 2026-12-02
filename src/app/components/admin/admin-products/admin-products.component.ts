import { CurrencyPipe } from '@angular/common';
import { Component, computed, ElementRef, inject, signal, viewChild } from '@angular/core';
import { ProductService } from '../../../core/services/product.service';
import { Product, ProductImage } from '../../../core/models/product.model';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { NotificationService } from '../../../core/services/notification.service';
import { ConfirmDialogService } from '../../../shared/components/confirm-dialog/confirm-dialog.service';
import { HlmAvatarImports } from '@spartan-ng/helm/avatar';
import { HlmBadgeImports } from '@spartan-ng/helm/badge';
import { HlmButton } from '@spartan-ng/helm/button';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { HlmFieldImports } from '@spartan-ng/helm/field';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { HlmInputGroupImports } from '@spartan-ng/helm/input-group';
import { HlmSelectImports } from '@spartan-ng/helm/select';
import { HlmSeparatorImports } from '@spartan-ng/helm/separator';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideGroup,
  lucideImagePlus,
  lucideImages,
  lucideInfo,
  lucideMoreHorizontal,
  lucidePackage,
  lucidePackagePlus,
  lucidePencil,
  lucideSave,
  lucideTrash2,
  lucideTrendingUp,
} from '@ng-icons/lucide';
import { CatalogService } from '../../../core/services/catalog.service';
import { HlmTableImports } from '@spartan-ng/helm/table';
import { HlmDropdownMenuImports } from '@spartan-ng/helm/dropdown-menu';
import { Router } from '@angular/router';
import { DashboardService } from '../../../core/services/dashboard.service';

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

@Component({
  imports: [
    CurrencyPipe,
    ReactiveFormsModule,
    HlmAvatarImports,
    HlmBadgeImports,
    HlmButton,
    HlmCardImports,
    HlmFieldImports,
    HlmInputImports,
    HlmInputGroupImports,
    HlmSelectImports,
    HlmSeparatorImports,
    HlmTableImports,
    HlmDropdownMenuImports,
    NgIcon,
  ],
  selector: 'app-admin-products',
  providers: [
    provideIcons({
      lucideImagePlus,
      lucideImages,
      lucideInfo,
      lucideMoreHorizontal,
      lucidePackage,
      lucidePackagePlus,
      lucidePencil,
      lucideSave,
      lucideTrash2,
      lucideGroup,
      lucideTrendingUp,
    }),
  ],
  styles: ``,
  templateUrl: './admin-products.component.html',
})
export class AdminProductsComponent {
  private readonly productService = inject(ProductService);
  private readonly catalogService = inject(CatalogService);
  private readonly dashboardService = inject(DashboardService);
  private readonly router = inject(Router);
  private readonly fb = inject(FormBuilder);
  private readonly notifyService = inject(NotificationService);
  private readonly confirmDialog = inject(ConfirmDialogService);
  private readonly fileInput = viewChild<ElementRef<HTMLInputElement>>('fileInput');
  private readonly productFormCard = viewChild<ElementRef<HTMLElement>>('productFormCard');

  protected readonly products = signal<Product[]>([]);
  protected readonly summaryData = this.dashboardService.summaryData;
  protected readonly topSellingProduct = computed(
    () => this.summaryData()?.bestProductsSelling?.[0] ?? null,
  );
  protected readonly loadingSummary = this.dashboardService.loading;
  protected readonly errorSummary = this.dashboardService.error;
  protected readonly categories = this.catalogService.categories;
  protected readonly subCategories = this.catalogService.subCategories;
  protected readonly editingId = signal<number | null>(null);
  protected readonly previews = signal<string[]>([]);
  // Imágenes que ya tiene el producto en el servidor (solo en modo edición)
  protected readonly existingImages = signal<ProductImage[]>([]);
  protected readonly loading = signal(false);
  protected readonly error = signal<string | null>(null);

  // Metodo creado para el template para obtener la imagen en miniatura de un producto
  protected readonly thumbnail = (p: Product): string =>
    p.images.length ? this.productService.imageUrl(p.images[0].id) : '';

  // Metodos creados para el template para obtener el nombre de la categoria y subcategoria a partir de sus ids
  protected readonly categoryLabel = (categoryId: number): string =>
    this.categories().find((c) => c.id === categoryId)?.name ?? '';
  protected readonly subCategoryLabel = (subCategoryId: number): string =>
    this.subCategories().find((sc) => sc.id === subCategoryId)?.name ?? '';

  // URL pública de una imagen existente, usada en el formulario al editar
  protected readonly imageUrl = (imageId: number): string => this.productService.imageUrl(imageId);

  protected goToVariants(product: Product): void {
    this.router.navigate(['/dashboard/productos', product.id, 'variantes']);
  }

  //Fomrulario para crear un producto
  protected productForm = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(120)]],
    description: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(500)]],
    price: [0, [Validators.required, Validators.min(0.01)]],
    categoryId: this.fb.control<number | null>(null, Validators.required),
    subCategoryId: this.fb.control<number | null>(null),
    images: this.fb.control<File[]>([], Validators.minLength(1)),
  });

  ngOnInit(): void {
    this.loadProducts();
    this.dashboardService.loadSummaryDates();
    this.catalogService.loadCategories();
    this.productForm.controls.subCategoryId.disable({ emitEvent: false });
    this.productForm.controls.categoryId.valueChanges.subscribe((categoryId) => {
      this.loadCategorySubcategories(categoryId);
    });
  }

  /**
   * Sincroniza las subcategorías disponibles con la categoría seleccionada.
   * Se usa tanto al cambiar la categoría manualmente como al preparar la edición.
   */
  private loadCategorySubcategories(
    categoryId: number | null,
    selectedSubCategoryId: number | null = null,
  ): void {
    this.catalogService.clearSubCategories();
    this.productForm.controls.subCategoryId.setValue(selectedSubCategoryId, { emitEvent: false });

    if (categoryId === null) {
      this.productForm.controls.subCategoryId.disable({ emitEvent: false });
      return;
    }

    this.productForm.controls.subCategoryId.enable({ emitEvent: false });
    this.catalogService.loadSubCategoriesByCategory(categoryId);
  }

  ///cargar los productos
  protected loadProducts(): void {
    this.loading.set(true);
    this.error.set(null);

    this.productService.getAll().subscribe({
      next: (data) => {
        console.log('getAll →', data, 'es array:', Array.isArray(data));
        this.products.set(Array.isArray(data) ? data : []);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Error al cargar los productos');
        this.loading.set(false);
      },
    });
  }

  //metodo para la creacion de un producto
  protected createProduct(): void {
    if (this.productForm.invalid) {
      this.productForm.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    this.error.set(null);

    this.productService.create(this.buildFormData()).subscribe({
      next: (newProduct) => {
        this.loading.set(false);
        this.products.update((current) => [...current, newProduct]);
        this.notifyService.created('producto');
        this.resetForm();
        this.dashboardService.loadSummaryDates();
      },
      error: () => {
        this.error.set('Error al crear el producto');
        this.loading.set(false);
        this.notifyService.error('No se pudo registrar el producto');
      },
    });
  }

  protected updateProduct(): void {
    const id = this.editingId();
    if (id === null) return;

    if (this.productForm.invalid) {
      this.productForm.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    this.error.set(null);

    this.productService.update(id, this.buildFormData()).subscribe({
      next: (updatedProduct) => {
        this.products.update((current) =>
          current.map((product) => (product.id === id ? updatedProduct : product)),
        );
        this.loading.set(false);
        this.notifyService.updated('producto');
        this.resetForm();
        this.dashboardService.loadSummaryDates();
      },
      error: () => {
        this.error.set('Error al actualizar el producto');
        this.loading.set(false);
        this.notifyService.error('No se pudo actualizar el producto');
      },
    });
  }

  protected async deleteProduct(id: number): Promise<void> {
    const product = this.products().find((p) => p.id === id);
    if (!product) return;

    const confirmed = await this.confirmDialog.confirm({
      title: 'Eliminar producto',
      description: `¿Está seguro de que desea eliminar el producto "${product.name}"? Esta acción no se puede deshacer?`,
      cancelLabel: 'Cancelar',
      confirmLabel: 'Eliminar',
    });

    if (!confirmed) return;

    this.loading.set(true);
    this.error.set(null);

    this.productService.delete(id).subscribe({
      next: () => {
        this.products.update((current) => current.filter((p) => p.id !== id));
        this.loading.set(false);
        this.notifyService.deleted('producto');
        this.dashboardService.loadSummaryDates();
      },
      error: () => {
        this.error.set('Error al eliminar el producto');
        this.loading.set(false);
        this.notifyService.error('No se pudo eliminar el producto');
      },
    });
  }

  // Prepara el formulario con los datos del producto seleccionado
  protected editProduct(product: Product): void {
    this.error.set(null);

    // Las imágenes nuevas que hubieran quedado seleccionadas se descartan
    this.revokePreviews();
    this.existingImages.set(product.images);
    this.clearFileInput();

    // En edición las imágenes son opcionales: si no se envían, el backend conserva las actuales
    this.productForm.controls.images.clearValidators();
    this.productForm.controls.images.updateValueAndValidity({ emitEvent: false });

    this.productForm.patchValue({
      name: product.name,
      description: product.description,
      price: product.price,
      images: [],
    });

    // emitEvent: false evita que el listener de categoría borre la subcategoría recién asignada
    this.productForm.controls.categoryId.setValue(product.categoryInfo.id, { emitEvent: false });
    this.loadCategorySubcategories(product.categoryInfo.id, product.subCategory?.id ?? null);

    this.productForm.markAsUntouched();
    this.editingId.set(product.id);

    this.productFormCard()?.nativeElement.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
  }

  //metodo para resetear el formulario y limpiar las previews de imagenes
  protected resetForm(): void {
    this.revokePreviews();
    this.existingImages.set([]);

    // Al salir de edición se vuelve a exigir al menos una imagen para crear
    this.productForm.controls.images.setValidators(Validators.minLength(1));
    this.productForm.reset();
    this.error.set(null);
    this.editingId.set(null);
    this.clearFileInput();
  }

  //metodo para manejar la selección de archivos
  protected onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const files = Array.from(input.files ?? []);

    const tooBig = files.find((file) => file.size > MAX_FILE_SIZE);
    if (tooBig) {
      this.productForm.controls.images.setValue([]);
      input.value = '';
      this.error.set(`"${tooBig.name}" supera los 5 MB`);
      return;
    }

    this.revokePreviews();
    this.previews.set(files.map((file) => URL.createObjectURL(file)));
    this.productForm.controls.images.setValue(files);
    this.productForm.controls.images.markAsTouched();
    this.error.set(null);
  }

  protected removeImage(index: number): void {
    const files = this.productForm.controls.images.value?.filter((_, i) => i !== index);
    URL.revokeObjectURL(this.previews()[index]);
    this.previews.set(files?.map((file) => URL.createObjectURL(file)) ?? []);
    this.productForm.controls.images.setValue(files ?? []);
  }

  private revokePreviews(): void {
    this.previews().forEach((url) => URL.revokeObjectURL(url));
    this.previews.set([]);
  }

  private clearFileInput(): void {
    const input = this.fileInput()?.nativeElement;
    if (input) {
      input.value = '';
    }
  }

  private buildFormData(): FormData {
    const { name, description, price, categoryId, subCategoryId, images } =
      this.productForm.getRawValue();

    const formData = new FormData();
    formData.append('name', name.trim());
    formData.append('description', description.trim());
    formData.append('price', String(price));

    // El formulario ya se valida antes de llegar aquí, pero evitamos enviar "null"
    if (categoryId !== null) {
      formData.append('categoryId', String(categoryId));
    }

    if (subCategoryId !== null) {
      formData.append('subCategoryId', String(subCategoryId));
    }

    images?.forEach((file) => formData.append('images', file));

    return formData;
  }

  protected onSubmit(): void {
    if (this.editingId() !== null) {
      this.updateProduct();
    } else {
      this.createProduct();
    }
  }
}
