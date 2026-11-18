import { SizeType } from './size.model';

export interface ProductVariant {
  id: number;
  productId: number;
  color: ColorInfo;
  size: SizeInfo;
  stock: number;
  minStock: number;
  availableStock:number;
}

export interface ProductVariantPayload{
    colorId: number | null;
    sizeId: number | null;
    stock: number;
    minStock: number;
}

export interface ColorInfo {
  id: number;
  name: string;
  codigoHex: string;
}

export interface SizeInfo {
  id: number;
  name: string;
  type: SizeType;
}
