import { Component, ElementRef, inject, OnDestroy, signal, viewChild } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { BannerService } from '../../../core/services/banner.service';
import { Banner } from '../../../core/models/banner.model';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { NotificationService } from '../../../core/services/notification.service';
import { HlmButton } from '@spartan-ng/helm/button';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { HlmFieldImports } from '@spartan-ng/helm/field';
import { HlmInput } from '@spartan-ng/helm/input';
import { HlmSeparatorImports } from '@spartan-ng/helm/separator';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideArrowUpRight,
  lucideImagePlus,
  lucideImages,
  lucideMoreHorizontal,
  lucidePower,
  lucideRefreshCw,
  lucideTrash2,
  lucideUpload,
} from '@ng-icons/lucide';
import { HlmTableImports } from '@spartan-ng/helm/table';
import { HlmDropdownMenuImports } from '@spartan-ng/helm/dropdown-menu';
import { HlmBadge } from '@spartan-ng/helm/badge';
import { ConfirmDialogService } from '../../../shared/components/confirm-dialog/confirm-dialog.service';

@Component({
  imports: [
    ReactiveFormsModule,
    HlmButton,
    HlmCardImports,
    HlmFieldImports,
    HlmInput,
    HlmSeparatorImports,
    NgIcon,
    HlmTableImports,
    HlmDropdownMenuImports,
    HlmBadge,
  ],
  providers: [
    provideIcons({
      lucideArrowUpRight,
      lucideImagePlus,
      lucideImages,
      lucideRefreshCw,
      lucideUpload,
      lucideMoreHorizontal,
      lucidePower,
      lucideTrash2,
    }),
  ],
  selector: 'app-admin-banner',
  styles: ``,
  templateUrl: './admin-banner.component.html',
})
export class AdminBannerComponent implements OnDestroy {
  private readonly bannerService = inject(BannerService);
  private readonly fb = inject(FormBuilder);
  private readonly notifyService = inject(NotificationService);
  private readonly confirmDialog = inject(ConfirmDialogService);
  private readonly document = inject(DOCUMENT);
  private readonly fileInput = viewChild<ElementRef<HTMLInputElement>>('bannerFile');
  private readonly mobileFileInput = viewChild<ElementRef<HTMLInputElement>>('mobileBannerFile');

  protected readonly banners = signal<Banner[]>([]);
  protected readonly loading = signal(false);
  protected readonly uploading = signal(false);
  protected readonly previewUrl = signal<string | null>(null);
  protected readonly mobilePreviewUrl = signal<string | null>(null);
  protected readonly error = signal<string | null>(null);
  protected readonly loadError = signal<string | null>(null);

  protected readonly bannerForm = this.fb.nonNullable.group({
    file: this.fb.control<File | null>(null, Validators.required),
    mobileFile: this.fb.control<File | null>(null),
  });

  ngOnInit() {
    this.getAll();
  }

  ngOnDestroy(): void {
    this.revokePreview(this.previewUrl());
    this.revokePreview(this.mobilePreviewUrl());
  }

  // obtener todos los banner disponibles
  protected getAll(): void {
    this.loading.set(true);
    this.loadError.set(null);

    this.bannerService.getAllBanners().subscribe({
      next: (data) => {
        this.banners.set(data);
        this.loading.set(false);
      },
      error: () => {
        this.loadError.set('No se pudieron cargar los banners.');
        this.loading.set(false);
      },
    });
  }

  //crear un nuevo banner
  protected create(): void {
    if (this.bannerForm.invalid) {
      this.bannerForm.markAllAsTouched();
      return;
    }

    const file = this.bannerForm.controls.file.value;
    const mobileFile = this.bannerForm.controls.mobileFile.value;

    if (!file) {
      return;
    }

    this.uploading.set(true);
    this.error.set(null);

    this.bannerService.upload(file, mobileFile).subscribe({
      next: (newBanner) => {
        this.banners.update((current) => [...current, newBanner]);
        this.loadError.set(null);
        this.resetForm();
        this.uploading.set(false);
        this.notifyService.created('banner');
      },
      error: () => {
        this.error.set('No se pudo subir el banner. Revisa la imagen e inténtalo de nuevo.');
        this.uploading.set(false);
        this.notifyService.error('No se pudo subir el banner');
      },
    });
  }

  //cambiar el estado activo de un banner
  protected toggleActive(banner: Banner, id: number): void {
    const newStatus = !banner.active;
    this.loading.set(true);
    this.error.set(null);

    this.bannerService.changeStatus(id, newStatus).subscribe({
      next: (updateStatus) => {
        this.banners.update((current) => current.map((b) => (b.id === id ? updateStatus : b)));
        this.loading.set(false);
        this.notifyService.updated('banner');
      },
      error: () => {
        this.error.set('No se pudo cambiar el estado del banner. Inténtalo de nuevo.');
        this.loading.set(false);
        this.notifyService.error('No se pudo cambiar el estado del banner');
      },
    });
  }

  protected selectMobileImage(id: number): void {
    const input = this.document.getElementById(`mobile-banner-update-${id}`);
    if (input instanceof HTMLInputElement) input.click();
  }

  protected updateMobileImage(event: Event, id: number): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;

    this.loading.set(true);
    this.error.set(null);
    this.bannerService.updateMobileImage(id, file).subscribe({
      next: (updatedBanner) => {
        this.banners.update((current) =>
          current.map((banner) => (banner.id === id ? updatedBanner : banner)),
        );
        this.loading.set(false);
        input.value = '';
        this.notifyService.updated('banner');
      },
      error: () => {
        this.loading.set(false);
        input.value = '';
        this.error.set('No se pudo guardar la imagen para celular. Inténtalo de nuevo.');
        this.notifyService.error('No se pudo guardar la imagen para celular');
      },
    });
  }

  //eliminar un banmer
  protected async delete(id: number): Promise<void> {
    const banner = this.banners().find((b) => b.id === id);
    if (!banner) return;

    const confirmed = await this.confirmDialog.confirm({
      title: 'Eliminar banner',
      description: '¿Estas seguro que quieres eliminar el banner?',
      confirmLabel: 'Eliminar',
      cancelLabel: 'Cancelar',
    });

    if (!confirmed) return;

    this.loading.set(true);
    this.error.set(null);

    this.bannerService.delete(id).subscribe({
      next: () => {
        this.banners.update((current) => current.filter((b) => b.id !== id));
        this.loading.set(false);
        this.notifyService.deleted('banner');
      },
      error: () => {
        this.error.set('No se pudo eliminar el banner. Inténtalo de nuevo.');
        this.loading.set(false);
        this.notifyService.error('No se pudo eliminar el banner');
      },
    });
  }

  protected onFileSelected(event: Event, isMobile = false): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0] ?? null;

    this.error.set(null);
    if (isMobile) {
      this.revokePreview(this.mobilePreviewUrl());
      this.mobilePreviewUrl.set(file ? URL.createObjectURL(file) : null);
      this.bannerForm.controls.mobileFile.setValue(file);
      this.bannerForm.controls.mobileFile.markAsTouched();
    } else {
      this.revokePreview(this.previewUrl());
      this.previewUrl.set(file ? URL.createObjectURL(file) : null);
      this.bannerForm.controls.file.setValue(file);
      this.bannerForm.controls.file.markAsTouched();
    }
  }

  protected clearFile(): void {
    this.error.set(null);
    this.revokePreview(this.previewUrl());
    this.revokePreview(this.mobilePreviewUrl());
    this.previewUrl.set(null);
    this.mobilePreviewUrl.set(null);
    this.bannerForm.controls.file.setValue(null);
    this.bannerForm.controls.mobileFile.setValue(null);
    this.bannerForm.controls.file.markAsUntouched();
    this.bannerForm.controls.mobileFile.markAsUntouched();

    const desktopInput = this.fileInput()?.nativeElement;
    if (desktopInput) desktopInput.value = '';
    const mobileInput = this.mobileFileInput()?.nativeElement;
    if (mobileInput) mobileInput.value = '';
  }

  protected formatFileSize(bytes: number): string {
    if (bytes < 1024) {
      return `${bytes} B`;
    }

    const kilobytes = bytes / 1024;
    if (kilobytes < 1024) {
      return `${Math.round(kilobytes)} KB`;
    }

    return `${(kilobytes / 1024).toFixed(1)} MB`;
  }

  protected formatContentType(contentType: string): string {
    const labels: Record<string, string> = {
      'image/jpeg': 'JPG',
      'image/jpg': 'JPG',
      'image/png': 'PNG',
      'image/webp': 'WebP',
    };

    return labels[contentType] ?? contentType;
  }

  protected onSubmit(): void {
    if (this.uploading()) {
      return;
    }

    this.create();
  }

  private resetForm(): void {
    this.bannerForm.reset();
    this.clearFile();
  }

  private revokePreview(url: string | null): void {
    if (url) URL.revokeObjectURL(url);
  }
}
