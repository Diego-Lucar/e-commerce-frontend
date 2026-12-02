import { Component, ElementRef, inject, signal, viewChild } from '@angular/core';
import { SizeService } from '../../../core/services/size.service';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { NotificationService } from '../../../core/services/notification.service';
import { ConfirmDialogService } from '../../../shared/components/confirm-dialog/confirm-dialog.service';
import { Size, SizeType } from '../../../core/models/size.model';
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
import { HlmSelectImports } from '@spartan-ng/helm/select';
import { HlmSeparatorImports } from '@spartan-ng/helm/separator';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideMoreHorizontal,
  lucidePlus,
  lucideRuler,
  lucideSave,
  lucideShapes,
  lucideTrendingUp,
} from '@ng-icons/lucide';
import { DashboardService } from '../../../core/services/dashboard.service';
import { HlmBadge } from '@spartan-ng/helm/badge';

@Component({
  imports: [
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
    HlmSelectImports,
    HlmSeparatorImports,
    NgIcon,
    HlmBadge,
    ReactiveFormsModule,
  ],
  selector: 'app-admin-sizes',
  providers: [
    provideIcons({
      lucideMoreHorizontal,
      lucidePlus,
      lucideRuler,
      lucideSave,
      lucideShapes,
      lucideTrendingUp,
    }),
  ],
  styles: ``,
  templateUrl: './admin-sizes.component.html',
})
export class AdminSizesComponent {
  private readonly fb = inject(FormBuilder);
  private readonly sizeService = inject(SizeService);
  private readonly notificationService = inject(NotificationService);
  private readonly confirmDialog = inject(ConfirmDialogService);
  private readonly dashboardService = inject(DashboardService);

  protected readonly sizes = signal<Size[]>([]);
  protected readonly summaryData = this.dashboardService.summaryData;
  protected readonly loadingSummary = this.dashboardService.loading;
  protected readonly errorSummary = this.dashboardService.error;
  protected readonly typesSize: SizeType[] = ['NUMERICA', 'ALFABETICA'];
  protected readonly loading = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly editingId = signal<number | null>(null);

  protected readonly sizeTypeLabel = (type: SizeType): string =>
    type === 'NUMERICA' ? 'Numérica' : 'Alfabética';

  protected readonly sizeTypeSummaryLabel = (type: string): string =>
    type === 'NUMERICA' ? 'Numérica' : type === 'ALFABETICA' ? 'Alfabética' : type;

  protected readonly sizeForm = this.fb.nonNullable.group({
    name: ['', Validators.required],
    type: ['' as SizeType, Validators.required],
  });

  private readonly sizeFormCard = viewChild<ElementRef<HTMLElement>>('sizeFormCard');

  ngOnInit(): void {
    this.loadSizes();
    this.dashboardService.loadSummaryDates();
  }
  //CARGAR TALLAS EXISTENTES
  protected loadSizes() {
    this.loading.set(true);
    this.error.set(null);

    this.sizeService.getAll().subscribe({
      next: (data) => {
        this.sizes.set(data);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Error al cargar tallas');
        this.loading.set(false);
      },
    });
  }

  //CREAR TALLA
  protected createSize(): void {
    if (this.sizeForm.invalid) {
      this.sizeForm.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    this.error.set(null);

    this.sizeService.create(this.sizeForm.getRawValue()).subscribe({
      next: (newSize) => {
        this.sizes.update((current) => [...current, newSize]);
        this.sizeForm.reset();
        this.loading.set(false);
        this.dashboardService.loadSummaryDates();
        this.notificationService.created('talla');
      },
      error: () => {
        this.error.set('Error al crear talla');
        this.loading.set(false);
        this.notificationService.error('No se pudo registrar la talla');
      },
    });
  }

  //EDITAR TALLA
  protected updateSize(): void {
    const id = this.editingId();
    if (id === null) return;

    if (this.sizeForm.invalid) {
      this.sizeForm.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    this.error.set(null);

    this.sizeService.update(id, this.sizeForm.getRawValue()).subscribe({
      //Exito
      next: (updateSize) => {
        this.sizes.update((current) => current.map((c) => (c.id === id ? updateSize : c)));
        this.sizeForm.reset();
        this.editingId.set(null);
        this.loading.set(false);
        this.dashboardService.loadSummaryDates();
        this.notificationService.updated('talla');
      },
      // Error
      error: () => {
        this.error.set('Error al actualizar la talla');
        this.loading.set(false);
        this.notificationService.error('No se pudo actualizar la talla');
      },
    });
  }
  //Prepar el formulario para edicion
  protected editSize(size: Size): void {
    this.error.set(null);
    this.editingId.set(size.id);
    this.sizeForm.patchValue({
      name: size.name,
      type: size.type,
    });
    this.sizeFormCard()?.nativeElement.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
  }

  protected async delete(id: number): Promise<void> {
    const size = this.sizes().find((c) => c.id === id);
    if (!size) return;

    const confirmed = await this.confirmDialog.confirm({
      title: 'Eliminar talla',
      description: '¿Estas seguro de eliminar esta talla?',
      confirmLabel: 'Eliminar',
      cancelLabel: 'Cancelar',
    });

    if (!confirmed) return;

    this.loading.set(true);
    this.error.set(null);

    this.sizeService.delete(id).subscribe({
      next: () => {
        this.sizes.update((current) => current.filter((c) => c.id !== id));
        this.loading.set(false);
        this.dashboardService.loadSummaryDates();
        this.notificationService.deleted('talla');
      },
      error: () => {
        this.error.set(
          'Error al eliminar talla: No se puede eliminar la talla porque esta siendo usada por una variante',
        );
        this.loading.set(false);
        this.notificationService.error('No se pudo eliminar la talla');
      },
    });
  }

  //Limpiar formulario y salir del modo edicon
  protected resetForm(): void {
    this.sizeForm.reset();
    this.editingId.set(null);
    this.error.set(null);
  }

  protected onSubmit(): void {
    if (this.editingId() !== null) {
      this.updateSize();
    } else {
      this.createSize();
    }
  }
}
