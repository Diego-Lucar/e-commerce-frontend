import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideCalendar,
  lucideCheckCircle2,
  lucideClock,
  lucideExternalLink,
  lucideEye,
  lucideMail,
  lucideMapPin,
  lucideMessageCircle,
  lucideMoreHorizontal,
  lucidePackage,
  lucidePhone,
  lucideReceipt,
  lucideRefreshCw,
  lucideRotateCw,
  lucideShoppingBag,
  lucideUser,
} from '@ng-icons/lucide';
import { HlmBadgeImports } from '@spartan-ng/helm/badge';
import { HlmButton } from '@spartan-ng/helm/button';
import { HlmDropdownMenuImports } from '@spartan-ng/helm/dropdown-menu';
import { HlmSeparatorImports } from '@spartan-ng/helm/separator';
import { HlmSheetImports } from '@spartan-ng/helm/sheet';
import { HlmTableImports } from '@spartan-ng/helm/table';
import {
  getAllowedTransitions,
  ORDER_STATUS_LABELS,
  OrderPayload,
  OrderResponse,
  OrderStatus,
  OrderStatusPayload,
} from '../../../core/models/order/order.model';
import { AdminOrderService } from '../../../core/services/admin-order.service';
import { NotificationService } from '../../../core/services/notification.service';

interface OrderStatusMeta {
  label: string;
  badgeClass: string;
  dotClass: string;
}

const ORDER_STATUS_META: Record<OrderStatus, OrderStatusMeta> = {
  PENDIENTE: {
    label: 'Pendiente',
    badgeClass:
      'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-800 dark:bg-amber-950/60 dark:text-amber-300',
    dotClass: 'bg-amber-500',
  },
  EN_PREPARACION: {
    label: 'En preparación',
    badgeClass:
      'border-sky-200 bg-sky-50 text-sky-800 dark:border-sky-800 dark:bg-sky-950/60 dark:text-sky-300',
    dotClass: 'bg-sky-500',
  },
  TERMINADO: {
    label: 'Terminado',
    badgeClass:
      'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300',
    dotClass: 'bg-emerald-500',
  },
  EXPIRADO: {
    label: 'Expirado',
    badgeClass:
      'border-slate-200 bg-slate-100 text-slate-700 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-300',
    dotClass: 'bg-slate-500',
  },
  CANCELADO: {
    label: 'Cancelado',
    badgeClass:
      'border-red-200 bg-red-50 text-red-700 dark:border-red-800 dark:bg-red-950/60 dark:text-red-300',
    dotClass: 'bg-red-500',
  },
};

@Component({
  imports: [
    CurrencyPipe,
    DatePipe,
    HlmBadgeImports,
    HlmButton,
    HlmDropdownMenuImports,
    HlmSeparatorImports,
    HlmSheetImports,
    HlmTableImports,
    NgIcon,
  ],
  selector: 'app-admin-orders',
  providers: [
    provideIcons({
      lucideCalendar,
      lucideCheckCircle2,
      lucideClock,
      lucideExternalLink,
      lucideEye,
      lucideMail,
      lucideMapPin,
      lucideMessageCircle,
      lucideMoreHorizontal,
      lucidePackage,
      lucidePhone,
      lucideReceipt,
      lucideRefreshCw,
      lucideRotateCw,
      lucideShoppingBag,
      lucideUser,
    }),
  ],
  styles: ``,
  templateUrl: './admin-orders.component.html',
})
export class AdminOrdersComponent {
  private readonly adminOrderService = inject(AdminOrderService);
  private readonly notifyService = inject(NotificationService);

  protected readonly loading = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly orders = signal<OrderResponse[]>([]);
  protected readonly selectedOrder = signal<OrderResponse | null>(null);
  protected readonly updateOrderId = signal<number | null>(null);
  protected readonly detailSheetOpen = signal(false);
  protected readonly statusLabel = ORDER_STATUS_LABELS;

  ngOnInit(): void {
    this.getAllOrders();
  }

  protected getAllOrders(): void {
    this.error.set(null);
    this.loading.set(true);

    this.adminOrderService.getAllOrders().subscribe({
      next: (data) => {
        this.orders.set(Array.isArray(data) ? data : []);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.error.set('Error al cargar las órdenes');
      },
    });
  }

  protected updateOrderStatus(order: OrderResponse, newStatus: OrderStatus , payload: OrderStatusPayload): void {
    this.error.set(null);
    this.updateOrderId.set(order.id);
    this.adminOrderService.updateOrderStatus(order.id, order.status, newStatus, payload).subscribe({
      next: (updateStatus) => {
        this.orders.update((list) =>
          list.map((item) => (item.id === updateStatus.id ? updateStatus : item)),
        );
      },
      error: () => {
        this.error.set('No se pudo actualizar el estado');
      },
    });
  }

  protected openOrderDetails(order: OrderResponse): void {
    this.selectedOrder.set(order);
    this.detailSheetOpen.set(true);
  }

  protected onDetailSheetStateChange(state: 'open' | 'closed'): void {
    this.detailSheetOpen.set(state === 'open');
  }

  protected onDetailSheetClosed(): void {
    if (!this.detailSheetOpen()) {
      this.selectedOrder.set(null);
    }
  }

  protected statusMeta(status: OrderStatus): OrderStatusMeta {
    return ORDER_STATUS_META[status];
  }

  protected totalUnits(order: OrderResponse): number {
    return order.items.reduce((total, item) => total + item.quantity, 0);
  }

  getNextStatus(status: OrderStatus): readonly OrderStatus[] {
    return getAllowedTransitions(status);
  }
}
