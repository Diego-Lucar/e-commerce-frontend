import { isPlatformBrowser } from '@angular/common';
import { computed, inject, Injectable, PLATFORM_ID, signal } from '@angular/core';
import { CartItem } from '../models/order/cart.model';
import { OrderItemPayload } from '../models/order/order-item.model';
import { OrderPreviewResponse } from '../models/order/order-preview.model';
import { NotificationService } from './notification.service';

const CART_STORAGE_KEY = 'imilla.cart';
const MAX_DISTINCT_ITEMS = 20;

@Injectable({
  providedIn: 'root',
})
export class CartService {
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly notify = inject(NotificationService);

  private readonly itemsSignal = signal<CartItem[]>(this.readFromStorage());

  /** Lista reactiva de ítems en el carrito. */
  readonly items = this.itemsSignal.asReadonly();

  /** Cantidad total de unidades sumando todos los ítems (para el badge del navbar). */
  readonly totalCount = computed(() =>
    this.items().reduce((total, item) => total + item.quantity, 0),
  );

  /** Subtotal estimado local antes de pasar por /api/orders/preview. */
  readonly estimatedTotal = computed(() =>
    this.items().reduce((total, item) => total + item.unitPrice * item.quantity, 0),
  );

  /** Indica si el carrito está vacío. */
  readonly isEmpty = computed(() => this.items().length === 0);

  /** Convierte los ítems del carrito al formato que esperan /api/orders/preview y /api/orders. */
  readonly orderItemPayloads = computed<OrderItemPayload[]>(() =>
    this.items().map((item) => ({
      variantId: item.variantId,
      quantity: item.quantity,
    })),
  );

  /**
   * Agrega una variante al carrito o incrementa su cantidad si ya existe.
   * Respeta el límite de 20 variantes distintas del backend y el stock máximo disponible.
   */
  addItem(newItem: CartItem): boolean {
    if (newItem.quantity <= 0 || newItem.maxStock <= 0) {
      this.notify.error('El producto seleccionado no tiene stock disponible.');
      return false;
    }

    const current = this.itemsSignal();
    const existingIndex = current.findIndex((i) => i.variantId === newItem.variantId);

    if (existingIndex !== -1) {
      const existing = current[existingIndex];
      const maxAllowed = newItem.maxStock;
      const nextQuantity = Math.min(existing.quantity + newItem.quantity, maxAllowed);

      if (nextQuantity === existing.quantity) {
        this.notify.error(`Solo hay ${maxAllowed} unidades disponibles de esta variante.`);
        return false;
      }

      const updated = current.map((item, index) =>
        index === existingIndex
          ? {
              ...item,
              unitPrice: newItem.unitPrice,
              maxStock: maxAllowed,
              quantity: nextQuantity,
            }
          : item,
      );

      this.setAndPersist(updated);
      return true;
    }

    if (current.length >= MAX_DISTINCT_ITEMS) {
      this.notify.error(
        `El carrito permite como máximo ${MAX_DISTINCT_ITEMS} productos distintos.`,
      );
      return false;
    }

    const clampedQuantity = Math.min(newItem.quantity, newItem.maxStock);
    this.setAndPersist([...current, { ...newItem, quantity: clampedQuantity }]);
    return true;
  }

  /**
   * Actualiza la cantidad de una variante específica.
   * Si la cantidad es 0 o menor, elimina el ítem del carrito.
   */
  updateQuantity(variantId: number, quantity: number): void {
    if (quantity <= 0) {
      this.removeItem(variantId);
      return;
    }

    const updated = this.itemsSignal().map((item) => {
      if (item.variantId !== variantId) return item;
      const safeMax = item.maxStock > 0 ? item.maxStock : quantity;
      return {
        ...item,
        quantity: Math.min(quantity, safeMax),
      };
    });

    this.setAndPersist(updated);
  }

  /**
   * Elimina una variante del carrito.
   */
  removeItem(variantId: number): void {
    const updated = this.itemsSignal().filter((item) => item.variantId !== variantId);
    this.setAndPersist(updated);
  }

  /**
   * Vacía todo el carrito y limpia el localStorage.
   */
  clear(): void {
    this.itemsSignal.set([]);
    if (this.isBrowser) {
      localStorage.removeItem(CART_STORAGE_KEY);
    }
  }

  /**
   * Sincroniza precios y stock máximo local con la respuesta real de POST /api/orders/preview.
   */
  syncWithPreview(preview: OrderPreviewResponse): void {
    const linesByVariant = new Map(preview.items.map((line) => [line.variantId, line]));

    const updated = this.itemsSignal().map((item) => {
      const line = linesByVariant.get(item.variantId);
      if (!line) return item;

      return {
        ...item,
        productName: line.productName,
        colorName: line.colorName,
        sizeName: line.sizeName,
        unitPrice: line.unitPrice,
        maxStock: line.availableStock,
      };
    });

    this.setAndPersist(updated);
  }

  private setAndPersist(items: CartItem[]): void {
    this.itemsSignal.set(items);
    if (this.isBrowser) {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    }
  }

  private readFromStorage(): CartItem[] {
    if (!this.isBrowser) return [];

    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];

    try {
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) {
        localStorage.removeItem(CART_STORAGE_KEY);
        return [];
      }

      return parsed.filter(
        (item): item is CartItem =>
          typeof item?.variantId === 'number' &&
          typeof item?.productId === 'number' &&
          typeof item?.quantity === 'number' &&
          item.quantity > 0,
      );
    } catch {
      localStorage.removeItem(CART_STORAGE_KEY);
      return [];
    }
  }
}
