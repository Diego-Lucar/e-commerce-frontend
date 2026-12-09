import { CurrencyPipe, DatePipe, isPlatformBrowser } from '@angular/common';
import { Component, computed, inject, PLATFORM_ID, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Title } from '@angular/platform-browser';
import { Router, RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideCalendarDays,
  lucideChevronDown,
  lucideClock,
  lucideMail,
  lucideMapPin,
  lucideMessageCircle,
  lucidePencil,
  lucidePhone,
  lucideRefreshCw,
  lucideShoppingBag,
} from '@ng-icons/lucide';
import { HlmBadgeImports } from '@spartan-ng/helm/badge';
import { HlmButton } from '@spartan-ng/helm/button';
import { Address } from '../../../core/models/address.model';
import { OrderResponse, OrderStatus } from '../../../core/models/order/order.model';
import { AddressService } from '../../../core/services/address.service';
import { AuthService } from '../../../core/services/auth.service';
import { NotificationService } from '../../../core/services/notification.service';
import { OrderService } from '../../../core/services/order.service';

interface OrderStatusMeta {
  label: string;
  badgeClass: string;
  dotClass: string;
}

const ORDER_STATUS_META: Record<OrderStatus, OrderStatusMeta> = {
  PENDIENTE: {
    label: 'Pendiente',
    badgeClass: 'border-amber-200 bg-amber-50 text-amber-900',
    dotClass: 'bg-amber-500',
  },
  EN_PREPARACION: {
    label: 'En preparación',
    badgeClass: 'border-sky-200 bg-sky-50 text-sky-900',
    dotClass: 'bg-sky-500',
  },
  TERMINADO: {
    label: 'Terminado',
    badgeClass: 'border-emerald-200 bg-emerald-50 text-emerald-900',
    dotClass: 'bg-emerald-500',
  },
  EXPIRADO: {
    label: 'Expirado',
    badgeClass: 'border-stone-200 bg-stone-100 text-stone-700',
    dotClass: 'bg-stone-500',
  },
  CANCELADO: {
    label: 'Cancelado',
    badgeClass: 'border-red-200 bg-red-50 text-red-800',
    dotClass: 'bg-red-500',
  },
};

@Component({
  imports: [
    CurrencyPipe,
    DatePipe,
    HlmBadgeImports,
    HlmButton,
    NgIcon,
    ReactiveFormsModule,
    RouterLink,
  ],
  selector: 'app-profile',
  styles: ``,
  templateUrl: './profile.component.html',
  providers: [
    provideIcons({
      lucideCalendarDays,
      lucideChevronDown,
      lucideClock,
      lucideMail,
      lucideMapPin,
      lucideMessageCircle,
      lucidePencil,
      lucidePhone,
      lucideRefreshCw,
      lucideShoppingBag,
    }),
  ],
})
export class ProfileComponent {
  protected readonly auth = inject(AuthService);
  private readonly fb = inject(FormBuilder);
  private readonly addressService = inject(AddressService);
  private readonly orderService = inject(OrderService);
  private readonly router = inject(Router);
  private readonly notifyService = inject(NotificationService);
  private readonly title = inject(Title);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  protected readonly address = signal<Address[]>([]);
  protected readonly loading = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly userId = signal<number | null>(null);
  protected readonly editingId = signal<number | null>(null);

  protected readonly orders = signal<OrderResponse[]>([]);
  protected readonly ordersLoading = signal(false);
  protected readonly ordersError = signal<string | null>(null);

  protected readonly initials = computed(() => {
    const user = this.auth.currentUser();
    if (!user) return '';
    return `${user.name.charAt(0)}${user.lastName.charAt(0)}`.toUpperCase();
  });

  constructor() {
    this.title.setTitle('Mi perfil — IMILLA');
  }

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
        this.loadOrders();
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

  protected loadOrders(): void {
    this.ordersLoading.set(true);
    this.ordersError.set(null);

    this.orderService.getMyOrders().subscribe({
      next: (data) => {
        const list = Array.isArray(data) ? data : [];
        this.orders.set(
          [...list].sort(
            (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
          ),
        );
        this.ordersLoading.set(false);
      },
      error: () => {
        this.ordersLoading.set(false);
        this.ordersError.set('No se pudieron cargar tus pedidos.');
      },
    });
  }

  protected statusMeta(status: OrderStatus): OrderStatusMeta {
    return ORDER_STATUS_META[status];
  }

  protected totalUnits(order: OrderResponse): number {
    return order.items.reduce((total, item) => total + item.quantity, 0);
  }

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
