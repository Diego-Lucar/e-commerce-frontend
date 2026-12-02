import { CurrencyPipe, DatePipe, DOCUMENT, isPlatformBrowser } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import {
  Component,
  computed,
  inject,
  linkedSignal,
  OnInit,
  PLATFORM_ID,
  signal,
} from '@angular/core';
import {
  disabled,
  form,
  FormField,
  maxLength,
  required,
  submit,
  validate,
} from '@angular/forms/signals';
import { RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideAlertCircle,
  lucideArrowLeft,
  lucideCheck,
  lucideClock,
  lucideMapPin,
  lucideMessageCircle,
  lucideMinus,
  lucidePlus,
  lucideRefreshCw,
  lucideShoppingBag,
  lucideTrash2,
} from '@ng-icons/lucide';
import { HlmButton } from '@spartan-ng/helm/button';
import { finalize, firstValueFrom } from 'rxjs';
import { Address, AddressPayload } from '../../../core/models/address.model';
import { OrderPreviewResponse, PreviewLine } from '../../../core/models/order/order-preview.model';
import { OrderResponse } from '../../../core/models/order/order.model';
import { AddressService } from '../../../core/services/address.service';
import { AuthService } from '../../../core/services/auth.service';
import { CartService } from '../../../core/services/cart.service';
import { NotificationService } from '../../../core/services/notification.service';
import { OrderService } from '../../../core/services/order.service';
import { ProductService } from '../../../core/services/product.service';

@Component({
  imports: [CurrencyPipe, DatePipe, RouterLink, FormField, NgIcon, HlmButton],
  providers: [
    provideIcons({
      lucideAlertCircle,
      lucideArrowLeft,
      lucideCheck,
      lucideClock,
      lucideMapPin,
      lucideMessageCircle,
      lucideMinus,
      lucidePlus,
      lucideRefreshCw,
      lucideShoppingBag,
      lucideTrash2,
    }),
  ],
  selector: 'app-store-checkout',
  templateUrl: './store-checkout.component.html',
})
export class StoreCheckoutComponent implements OnInit {
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly document = inject(DOCUMENT);
  private readonly authService = inject(AuthService);
  private readonly addressService = inject(AddressService);
  private readonly cartService = inject(CartService);
  private readonly orderService = inject(OrderService);
  private readonly productService = inject(ProductService);
  private readonly notifyService = inject(NotificationService);

  // ── Usuario y Carrito ────────────────────────────────────────────────
  protected readonly currentUser = this.authService.currentUser;
  protected readonly cartItems = this.cartService.items;
  protected readonly isCartEmpty = this.cartService.isEmpty;
  protected readonly totalItemsCount = this.cartService.totalCount;
  protected readonly estimatedTotal = this.cartService.estimatedTotal;

  // ── Direcciones de Entrega ───────────────────────────────────────────
  protected readonly addresses = signal<Address[]>([]);
  protected readonly loadingAddresses = signal(false);
  protected readonly addressLoadError = signal<string | null>(null);
  protected readonly showAddressForm = signal(false);
  protected readonly savingAddress = signal(false);
  protected readonly addressSaveError = signal<string | null>(null);

  protected readonly selectedAddressId = linkedSignal<Address[], number | null>({
    source: this.addresses,
    computation: (list, previous) => {
      const prevId = previous?.value ?? null;
      if (prevId !== null && list.some((addr) => addr.id === prevId)) {
        return prevId;
      }
      return list[0]?.id ?? null;
    },
  });

  protected readonly addressModel = signal<AddressPayload>({
    department: '',
    province: '',
    district: '',
    streetAddress: '',
  });

  protected readonly addressForm = form(this.addressModel, (path) => {
    disabled(path, { when: () => this.savingAddress() });

    required(path.department, { message: 'Ingresa el departamento.' });
    maxLength(path.department, 30, { message: 'Máximo 30 caracteres.' });
    validate(path.department, ({ value }) =>
      value().length > 0 && value().trim().length === 0
        ? { kind: 'blank', message: 'Ingresa un departamento válido.' }
        : undefined,
    );

    required(path.province, { message: 'Ingresa la provincia.' });
    maxLength(path.province, 30, { message: 'Máximo 30 caracteres.' });
    validate(path.province, ({ value }) =>
      value().length > 0 && value().trim().length === 0
        ? { kind: 'blank', message: 'Ingresa una provincia válida.' }
        : undefined,
    );

    required(path.district, { message: 'Ingresa el distrito.' });
    maxLength(path.district, 30, { message: 'Máximo 30 caracteres.' });
    validate(path.district, ({ value }) =>
      value().length > 0 && value().trim().length === 0
        ? { kind: 'blank', message: 'Ingresa un distrito válido.' }
        : undefined,
    );

    required(path.streetAddress, { message: 'Ingresa la dirección exacta.' });
    maxLength(path.streetAddress, 150, { message: 'Máximo 150 caracteres.' });
    validate(path.streetAddress, ({ value }) =>
      value().length > 0 && value().trim().length === 0
        ? { kind: 'blank', message: 'Ingresa una dirección válida.' }
        : undefined,
    );
  });

  // ── Validación /preview y Creación del Pedido ────────────────────────
  protected readonly preview = signal<OrderPreviewResponse | null>(null);
  protected readonly loadingPreview = signal(false);
  protected readonly previewError = signal<string | null>(null);

  protected readonly submittingOrder = signal(false);
  protected readonly orderError = signal<string | null>(null);
  protected readonly confirmedOrder = signal<OrderResponse | null>(null);

  protected readonly displayTotal = computed(
    () => this.preview()?.total ?? this.estimatedTotal(),
  );

  protected readonly canConfirmOrder = computed(() => {
    if (
      this.isCartEmpty() ||
      this.loadingPreview() ||
      this.submittingOrder() ||
      this.savingAddress() ||
      this.selectedAddressId() === null
    ) {
      return false;
    }
    const currentPreview = this.preview();
    return currentPreview !== null && currentPreview.valid;
  });

  ngOnInit(): void {
    if (!this.isBrowser) return;

    this.refreshPreview();
    this.loadAddresses();

    this.authService.refreshProfile().subscribe({
      error: () => undefined,
    });
  }

  protected loadAddresses(): void {
    const userId = this.currentUser()?.id;
    if (!userId) return;

    this.loadingAddresses.set(true);
    this.addressLoadError.set(null);

    this.addressService
      .findAll(userId)
      .pipe(finalize(() => this.loadingAddresses.set(false)))
      .subscribe({
        next: (data) => {
          this.addresses.set(data);
          if (data.length === 0) {
            this.showAddressForm.set(true);
          }
        },
        error: () => {
          this.addressLoadError.set('No pudimos cargar tus direcciones guardadas.');
        },
      });
  }

  protected selectAddress(addressId: number): void {
    this.selectedAddressId.set(addressId);
    this.orderError.set(null);
  }

  protected toggleAddressForm(open: boolean): void {
    this.showAddressForm.set(open);
    this.addressSaveError.set(null);
    if (!open) {
      this.resetAddressForm();
    }
  }

  protected onSaveAddress(event: Event): void {
    event.preventDefault();
    const userId = this.currentUser()?.id;
    if (!userId || this.savingAddress()) return;

    void submit(this.addressForm, async () => {
      this.savingAddress.set(true);
      this.addressSaveError.set(null);

      const raw = this.addressModel();
      const payload: AddressPayload = {
        department: raw.department.trim(),
        province: raw.province.trim(),
        district: raw.district.trim(),
        streetAddress: raw.streetAddress.trim(),
      };

      try {
        const created = await firstValueFrom(this.addressService.create(userId, payload));
        this.addresses.update((current) => [...current, created]);
        this.selectedAddressId.set(created.id);
        this.resetAddressForm();
        this.showAddressForm.set(false);
        this.notifyService.created('dirección de entrega');
      } catch (err: unknown) {
        const message = this.extractBackendMessage(
          err,
          'No se pudo guardar la dirección. Revisa los datos e inténtalo de nuevo.',
        );
        this.addressSaveError.set(message);
        this.notifyService.error(message);
      } finally {
        this.savingAddress.set(false);
      }
    });
  }

  protected refreshPreview(): void {
    const payloads = this.cartService.orderItemPayloads();
    if (payloads.length === 0) {
      this.preview.set(null);
      this.previewError.set(null);
      return;
    }

    this.loadingPreview.set(true);
    this.previewError.set(null);

    this.orderService
      .previewOrder({ orderItems: payloads })
      .pipe(finalize(() => this.loadingPreview.set(false)))
      .subscribe({
        next: (response) => {
          this.preview.set(response);
          this.cartService.syncWithPreview(response);
        },
        error: () => {
          this.previewError.set(
            'No pudimos validar la disponibilidad actual. Comprueba tu conexión y vuelve a intentar.',
          );
        },
      });
  }

  protected getPreviewLine(variantId: number): PreviewLine | undefined {
    return this.preview()?.items.find((line) => line.variantId === variantId);
  }

  protected changeItemQuantity(variantId: number, currentQuantity: number, delta: number): void {
    this.cartService.updateQuantity(variantId, currentQuantity + delta);
    this.orderError.set(null);
    this.refreshPreview();
  }

  protected adjustToAvailableStock(variantId: number, availableStock: number): void {
    if (availableStock <= 0) {
      this.removeCartItem(variantId);
      return;
    }
    this.cartService.updateQuantity(variantId, availableStock);
    this.orderError.set(null);
    this.refreshPreview();
  }

  protected removeCartItem(variantId: number): void {
    this.cartService.removeItem(variantId);
    this.orderError.set(null);
    this.refreshPreview();
  }

  protected confirmOrder(): void {
    const addressId = this.selectedAddressId();
    const orderItems = this.cartService.orderItemPayloads();

    if (!this.canConfirmOrder() || addressId === null || orderItems.length === 0) {
      return;
    }

    this.submittingOrder.set(true);
    this.orderError.set(null);

    this.orderService
      .createOrder({ addressId, orderItems })
      .pipe(finalize(() => this.submittingOrder.set(false)))
      .subscribe({
        next: (order) => {
          this.confirmedOrder.set(order);
          this.cartService.clear();
          this.preview.set(null);
          this.notifyService.orderCreated(order.orderNumber);
          this.document.defaultView?.scrollTo({ top: 0, behavior: 'smooth' });
          this.document.defaultView?.open(order.whatsappUrl, '_blank', 'noopener,noreferrer');
        },
        error: (err: unknown) => {
          const message = this.extractBackendMessage(
            err,
            'No se pudo registrar el pedido. Verifica la disponibilidad de las prendas.',
          );
          this.orderError.set(message);
          this.notifyService.error(message);
          this.refreshPreview();
        },
      });
  }

  protected imageUrl(imageId: number): string {
    return this.productService.imageUrl(imageId);
  }

  private resetAddressForm(): void {
    this.addressModel.set({
      department: '',
      province: '',
      district: '',
      streetAddress: '',
    });
    this.addressForm().reset();
  }

  private extractBackendMessage(err: unknown, fallback: string): string {
    if (err instanceof HttpErrorResponse) {
      const body = err.error as { message?: string } | null;
      if (typeof body?.message === 'string' && body.message.trim().length > 0) {
        return body.message;
      }
    }
    return fallback;
  }
}
