import { Component, ElementRef, inject, signal, viewChild } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { HlmBadgeImports } from '@spartan-ng/helm/badge';
import { HlmButton } from '@spartan-ng/helm/button';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { HlmFieldImports } from '@spartan-ng/helm/field';
import { HlmInputGroupImports } from '@spartan-ng/helm/input-group';
import { HlmSelectImports } from '@spartan-ng/helm/select';
import { HlmSeparatorImports } from '@spartan-ng/helm/separator';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideArrowLeft,
  lucideBoxes,
  lucideInfo,
  lucideMoreHorizontal,
  lucidePackagePlus,
  lucidePalette,
  lucideTriangleAlert,
} from '@ng-icons/lucide';
import { Color } from '../../../core/models/color.model';
import { Size } from '../../../core/models/size.model';
import { ProductVariant } from '../../../core/models/product-variant.model';
import { CatalogService } from '../../../core/services/catalog.service';
import { NotificationService } from '../../../core/services/notification.service';
import { ProductVariantService } from '../../../core/services/product-variant.service';
import { HlmTableImports } from '@spartan-ng/helm/table';
import { HlmDropdownMenuImports } from '@spartan-ng/helm/dropdown-menu';
import { ConfirmDialogService } from '../../../shared/components/confirm-dialog/confirm-dialog.service';

@Component({
  imports: [
    ReactiveFormsModule,
    HlmBadgeImports,
    HlmButton,
    HlmCardImports,
    HlmFieldImports,
    HlmInputGroupImports,
    HlmSelectImports,
    HlmSeparatorImports,
    HlmTableImports,
    HlmDropdownMenuImports,
    NgIcon,
    RouterLink,
  ],
  selector: 'app-admin-product-variants',
  providers: [
    provideIcons({
      lucideBoxes,
      lucideInfo,
      lucidePackagePlus,
      lucidePalette,
      lucideTriangleAlert,
      lucideMoreHorizontal,
      lucideArrowLeft,
    }),
  ],
  styles: ``,
  templateUrl: './admin-product-variants.component.html',
})
export class AdminProductVariantsComponent {
  private readonly notification = inject(NotificationService);
  private readonly confirmDialog = inject(ConfirmDialogService);
  private readonly activatedRoute = inject(ActivatedRoute);
  private readonly variantService = inject(ProductVariantService);
  private readonly catalogService = inject(CatalogService);
  private readonly fb = inject(FormBuilder);

  private readonly variantFormCard = viewChild<ElementRef<HTMLElement>>('variantFormCard');

  protected readonly variant = signal<ProductVariant[]>([]);
  protected readonly editingVariantId = signal<number | null>(null);
  protected readonly color = this.catalogService.colors;
  protected readonly size = this.catalogService.sizes;
  protected readonly loading = signal(false);
  protected readonly error = signal<string | null>(null);

  protected productId!: number;

  protected variantForm = this.fb.nonNullable.group({
    colorId: this.fb.control<number | null>(null, Validators.required),
    sizeId: this.fb.control<number | null>(null, Validators.required),
    stock: [0, [Validators.required, Validators.min(0)]],
    minStock: [0, [Validators.required, Validators.min(0)]],
  });

  protected readonly colorLabel = (colorId: number): string =>
    this.color().find((color) => color.id === colorId)?.name ?? '';

  protected readonly sizeLabel = (sizeId: number): string =>
    this.size().find((size) => size.id === sizeId)?.name ?? '';

  protected readonly selectedColor = (): Color | undefined =>
    this.color().find((color) => color.id === this.variantForm.controls.colorId.value);

  protected readonly selectedSize = (): Size | undefined =>
    this.size().find((size) => size.id === this.variantForm.controls.sizeId.value);

  protected resetForm(): void {
    this.variantForm.reset();
    this.editingVariantId.set(null);
    this.error.set(null);
  }

  ngOnInit() {
    this.activatedRoute.paramMap.subscribe((param) => {
      const productIdParam = param.get('productId');
      const productId = Number(productIdParam);

      if (Number.isInteger(productId) && productId > 0) {
        this.productId = productId;
        this.loadVariants(this.productId);
        this.catalogService.loadColors();
        this.catalogService.loadSizes();
        return;
      }

      this.variant.set([]);
      this.error.set('El ID del producto no es válido.');
    });
  }

  protected loadVariants(productId: number): void {
    this.loading.set(true);
    this.error.set(null);

    this.variantService.getAllByProductId(productId).subscribe({
      next: (data) => {
        this.variant.set(data);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.error.set('No se pudieron cargar las variantes del producto.');
      },
    });
  }

  protected createVariant(): void {
    if (this.variantForm.invalid) {
      this.variantForm.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    this.error.set(null);

    this.variantService.create(this.productId, this.variantForm.getRawValue()).subscribe({
      next: (newVariant) => {
        this.variant.update((current) => [...current, newVariant]);
        this.variantForm.reset();
        this.loading.set(false);
        this.notification.created('variante');
      },
      error: () => {
        this.loading.set(false);
        this.error.set('No se pudo crear la variante del producto.');
        this.notification.error('No se pudo crear la variante del producto.');
      },
    });
  }

  protected updateVariant(): void {
    const variantId = this.editingVariantId();
    if (variantId === null) return;

    if (this.variantForm.invalid) {
      this.variantForm.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    this.error.set(null);

    this.variantService
      .update(this.productId, variantId, this.variantForm.getRawValue())
      .subscribe({
        next: (updateVariant) => {
          this.variant.update((current) =>
            current.map((v) => (v.id === variantId ? updateVariant : v)),
          );
          this.loading.set(false);
          this.resetForm();
          this.notification.updated('variante');
        },
        error: () => {
          this.error.set('No se pudo actualizar la variante del producto.');
          this.loading.set(false);
          this.notification.error('No se pudo actualizar la variante del producto.');
        },
      });
  }

  protected async deleteVariant(variantId: number): Promise<void> {
    const variant = this.variant().find((v) => v.id == variantId);
    if (!variant) return;

    const confirmed = await this.confirmDialog.confirm({
      title: 'Eliminar variante',
      description: `¿Está seguro de que desea eliminar la variante del producto con color "${variant.color.name}" y talla "${variant.size.name}"? Esta acción no se puede deshacer.`,
      cancelLabel: 'Cancelar',
      confirmLabel: 'Eliminar',
    });

    if (!confirmed) return;

    this.loading.set(true);
    this.error.set(null);

    this.variantService.delete(this.productId, variantId).subscribe({
      next: () => {
        this.variant.update((current) => current.filter((v) => v.id !== variantId));
        this.loading.set(false);
        this.notification.deleted('variante');
      },
      error: () => {
        this.error.set('No se pudo eliminar la variante del producto.');
        this.loading.set(false);
        this.notification.error('No se pudo eliminar la variante del producto.');
      },
    });
  }

  protected editVariant(variant: ProductVariant): void {
    this.error.set(null);
    this.editingVariantId.set(variant.id);
    this.variantForm.patchValue({
      colorId: variant.color.id,
      sizeId: variant.size.id,
      stock: variant.stock,
      minStock: variant.minStock,
    });
    this.variantFormCard()?.nativeElement.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
  }

  protected onSubmit(): void {
    if (this.editingVariantId() !== null) {
      this.updateVariant();
      return;
    } else {
      this.createVariant();
    }
  }
}
