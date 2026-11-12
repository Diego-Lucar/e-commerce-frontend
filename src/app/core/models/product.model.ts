import { CategoryInfo } from './category.model';
import { SubCategory } from './subcategoy.model';

export interface ProductPayload {
  name: string;
  description: string;
  price: number;
  categoryId: number;
  subCategoryId: number;
}

export interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  subCategoryInfo: SubCategory;
  categoryInfo: CategoryInfo;
}
