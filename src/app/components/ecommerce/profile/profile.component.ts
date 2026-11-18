import { isPlatformBrowser } from '@angular/common';
import { Component, inject, PLATFORM_ID, signal } from '@angular/core';
import { AuthService } from '../../../core/services/auth.service';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AddressService } from '../../../core/services/address.service';
import { Address } from '../../../core/models/address.model';
import { Router } from '@angular/router';
import { NotificationService } from '../../../core/services/notification.service';

@Component({
  imports: [ReactiveFormsModule],
  selector: 'app-profile',
  styles: ``,
  templateUrl: './profile.component.html',
})
export class ProfileComponent {
  protected readonly auth = inject(AuthService);
  private readonly fb = inject(FormBuilder);
  private readonly addressService = inject(AddressService);
  private readonly router = inject(Router);
  private readonly notifyService = inject(NotificationService);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  protected readonly address = signal<Address[]>([]);
  protected readonly loading = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly userId = signal<number | null>(null);
  protected readonly editingId = signal<number | null>(null);

  ngOnInit() {
    if (!this.isBrowser) return;

    const userId = this.auth.currentUser()?.id;
    if (!userId) {
      void this.router.navigate(['/login']);
      return;
    }

    this.auth.refreshProfile().subscribe({
      next: (user) => {
        this.userId.set(user.id);
        this.loadAddresses(user.id);
      },
      error: () => {
        this.error.set('Error al cargar el perfil');
      },
    });
  }

  protected readonly addressForm = this.fb.nonNullable.group({
    province: ['', Validators.required],
    department: ['', Validators.required],
    district: ['', Validators.required],
    streetAddress: ['', Validators.required],
  });

  private loadAddresses(userId: number) {
    this.loading.set(true);
    this.error.set(null);
    this.addressService.findAll(userId).subscribe({
      next: (data) => {
        this.loading.set(false);
        this.address.set(data);
      },
      error: () => {
        this.loading.set(false);
        this.error.set('Error al cargar las direcciones');
      },
    });
  }

  private createAddress(userId: number) {
    if (this.loading()) return;

    if (this.addressForm.invalid) {
      this.addressForm.markAllAsTouched();
      return;
    }
    this.loading.set(true);
    this.error.set(null);

    this.addressService.create(userId, this.addressForm.getRawValue()).subscribe({
      next: (newAddress) => {
        this.address.update((current) => [...current, newAddress]);
        this.loading.set(false);
        this.notifyService.created('dirección');
        this.resetForm();
      },
      error: () => {
        this.loading.set(false);
        this.error.set('Error al crear la dirección');
        this.notifyService.error('Error al crear la dirección');
      },
    });
  }

  private updateAddress(userId: number) {
    const id = this.editingId();
    if (id === null) return;

    if (this.addressForm.invalid) {
      this.addressForm.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    this.error.set(null);

    this.addressService.update(userId, id, this.addressForm.getRawValue()).subscribe({
      next: (updatedAddress) => {
        this.address.update((current) => current.map((a) => (a.id === id ? updatedAddress : a)));
        this.loading.set(false);
        this.notifyService.updated('dirección');
        this.resetForm();
        this.editingId.set(null);
      },
      error: () => {
        this.loading.set(false);
        this.error.set('Error al actualizar la dirección');
        this.notifyService.error('Error al actualizar la dirección');
      },
    });
  }

  protected editAddress(address: Address): void {
    this.error.set(null);
    this.editingId.set(address.id);
    this.addressForm.patchValue({
      province: address.province,
      department: address.department,
      district: address.district,
      streetAddress: address.streetAddress,
    });
  }

  protected resetForm(): void {
    this.editingId.set(null);
    this.addressForm.reset();
    this.error.set(null);
  }

  protected onSubmit(): void {
    const userId = this.userId();
    if (!userId) {
      this.error.set('No se pudo identificar al usuario');
      return;
    }
    if (this.editingId() !== null) {
      this.updateAddress(userId);
      return;
    } else {
      this.createAddress(userId);
    }
  }
}
