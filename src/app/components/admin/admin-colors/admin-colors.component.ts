import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ColorService } from '../../../core/services/color.service';
import { Color } from '../../../core/models/color.model';
import { HlmTableImports } from '@spartan-ng/helm/table';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmDropdownMenuImports } from '@spartan-ng/helm/dropdown-menu';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { HlmFieldImports } from '@spartan-ng/helm/field';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { HlmInputGroupImports } from '@spartan-ng/helm/input-group';
import { HlmSeparatorImports } from '@spartan-ng/helm/separator';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideClock,
  lucideMoreHorizontal,
  lucidePalette,
  lucidePlus,
  lucideSave,
  lucideTrendingUp,
} from '@ng-icons/lucide';
import { NotificationService } from '../../../core/services/notification.service';
import { ConfirmDialogService } from '../../../shared/components/confirm-dialog/confirm-dialog.service';
import { DashboardService } from '../../../core/services/dashboard.service';
import { HlmBadge } from '@spartan-ng/helm/badge';

@Component({
  imports: [
    ReactiveFormsModule,
    HlmTableImports,
    HlmButtonImports,
    HlmDropdownMenuImports,
    HlmCardImports,
    HlmFieldImports,
    HlmInputImports,
    HlmInputGroupImports,
    HlmSeparatorImports,
    NgIcon,
    HlmBadge,
  ],
  selector: 'app-admin-colors',
  providers: [
    provideIcons({
      lucideClock,
      lucideMoreHorizontal,
      lucidePalette,
      lucidePlus,
      lucideSave,
      lucideTrendingUp,
    }),
  ],
  styles: ``,
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './admin-colors.component.html',
})
export class AdminColorsComponent {
  private readonly fb = inject(FormBuilder);
  private readonly colorService = inject(ColorService);
  private readonly notificationService = inject(NotificationService);
  private readonly confirmDialog = inject(ConfirmDialogService);
  private readonly dashboardService = inject(DashboardService);

  protected readonly colors = signal<Color[]>([]);
  protected readonly summaryData = this.dashboardService.summaryData;
  protected readonly summaryLoading = this.dashboardService.loading;
  protected readonly summaryError = this.dashboardService.error;
  protected readonly loading = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly editingId = signal<number | null>(null);

  protected readonly colorForm = this.fb.nonNullable.group({
    name: ['', [Validators.required]],
    codigoHex: ['', [Validators.required, Validators.pattern(/^#[0-9A-Fa-f]{6}$/)]],
  });

  private readonly colorFormCard = viewChild<ElementRef<HTMLElement>>('colorFormCard');

  ngOnInit(): void {
    this.loadColors();
    this.dashboardService.loadSummaryDates();
  }

  //Obtener todos los colores
  protected loadColors(): void {
    this.loading.set(true);
    this.error.set(null);

    this.colorService.getAll().subscribe({
      next: (data) => {
        this.colors.set(data);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Error al cargar colores');
        this.loading.set(false);
      },
    });
  }

  //crear un nuevo color
  protected createColor(): void {
    if (this.colorForm.invalid) {
      this.colorForm.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    this.error.set(null);

    this.colorService.create(this.colorForm.getRawValue()).subscribe({
      next: (newColor) => {
        this.colors.update((current) => [...current, newColor]);
        this.colorForm.reset();
        this.loading.set(false);
        this.notificationService.created('color');
        this.dashboardService.loadSummaryDates();
      },
      error: () => {
        this.error.set('Error al crear color');
        this.loading.set(false);
        this.notificationService.error('No se pudo registrar el color');
      },
    });
  }

  // editar un color
  protected updateColor(): void {
    const id = this.editingId();
    if (id === null) {
      return;
    }

    if (this.colorForm.invalid) {
      this.colorForm.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    this.error.set(null);

    this.colorService.update(id, this.colorForm.getRawValue()).subscribe({
      next: (updatedColor) => {
        this.colors.update((current) => current.map((c) => (c.id === id ? updatedColor : c)));
        this.colorForm.reset();
        this.editingId.set(null);
        this.loading.set(false);
        this.notificationService.updated('color');
        this.dashboardService.loadSummaryDates();
      },
      error: () => {
        this.error.set('Error al actualizar color');
        this.loading.set(false);
        this.notificationService.error('No se pudo actualizar el color');
      },
    });
  }

  // eliminar un color
  protected async delete(id: number): Promise<void> {
    const color = this.colors().find((c) => c.id === id);
    if (!color) return;

    const confirmed = await this.confirmDialog.confirm({
      title: 'Eliminar color',
      description: `¿Estas seguro de eliminar el color "${color.name}"?`,
      confirmLabel: 'Eliminar',
      cancelLabel: 'Cancelar',
    });

    if (!confirmed) return;

    this.loading.set(true);
    this.error.set(null);

    this.colorService.delete(id).subscribe({
      next: () => {
        this.colors.update((current) => current.filter((c) => c.id !== id));
        this.loading.set(false);
        this.notificationService.deleted('color');
        this.dashboardService.loadSummaryDates();
      },
      error: () => {
        this.error.set('Error al eliminar color');
        this.loading.set(false);
        this.notificationService.error('No se pudo eliminar el color');
      },
    });
  }

  //preparar formulario para edicion
  protected editColor(color: Color): void {
    this.error.set(null);
    this.editingId.set(color.id);
    this.colorForm.patchValue({
      name: color.name,
      codigoHex: color.codigoHex,
    });
    this.colorFormCard()?.nativeElement.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
  }

  //limpiar el formulario y salir del modo edicion
  protected resetForm(): void {
    this.colorForm.reset();
    this.editingId.set(null);
    this.error.set(null);
  }

  protected onSubmit(): void {
    if (this.editingId() !== null) {
      this.updateColor();
    } else {
      this.createColor();
    }
  }
}
