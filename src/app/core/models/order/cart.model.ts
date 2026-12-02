export interface CartItem {
  variantId: number;
  productId: number;
  productName: string;
  colorName: string;
  sizeName: string;
  unitPrice: number;
  quantity: number;
  maxStock: number;
  imageId: number | null;
}
