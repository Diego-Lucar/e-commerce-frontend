import { CategoryInfo } from './category.model';
import { ProductVariant } from './product-variant.model';
import { SubCategoryInfo } from './subcategoy.model';

export interface ProductDetail {
  id: number;
  name: string;
  description: string;
  price: number;
  category: CategoryInfo;
  subCategory: SubCategoryInfo;
  variants: ProductVariant[];
  images: ProductImage[];
}

export interface ProductImage {
  id: number;
  contentType: string;
}
