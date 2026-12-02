import { OrderItemPayload } from './order-item.model';

export interface OrderPreviewResponse {
  valid: boolean;
  items: PreviewLine[];
  total: number;
  messages: string[];
}

export interface OrderPreviewPayload {
  orderItems: OrderItemPayload[];
}
export interface PreviewLine {
  variantId: number;
  productName: string;
  colorName: string;
  sizeName: string;
  unitPrice: number;
  quantity: number;
  availableStock: number;
  subtotal: number;
  available: boolean;
  message: string;
}
