export interface OrderItemResponse {
  variantId: number;
  productName: string;
  colorName: string;
  sizeName: string;
  unitPrice: number;
  quantity: number;
  subtotal: number;
}

export interface OrderItemPayload {
  variantId: number;
  quantity: number;
}
