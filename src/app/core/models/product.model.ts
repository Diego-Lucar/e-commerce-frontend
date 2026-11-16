import { CategoryInfo } from './category.model';
import { SubCategoryInfo } from './subcategoy.model';

export interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  subCategory: SubCategoryInfo | null;
  categoryInfo: CategoryInfo;
  images: ProductImage[];
}

export interface ProductImage {
  id: number;
  contentType: string;
}
