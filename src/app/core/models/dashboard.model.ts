export interface SummaryResponseDTO {
  totalCategory: number;
  totalSubCategories: number;
  topCategory: CategoryMostProducts | null;
  productsByCategory: ProductByCategory[];
  totalProducts: number;
  totalVariants: number;
  bestProductsSelling: BestProductsSelling[];
  totalColor: number;
  lastColorAdd: string | null;
  mostUsageColor: MostUsageColor | null;
  totalSizes: number;
  mostSizeSelling: MostSizeSelling | null;
  sizesForType: SizesForType[];
}

export interface CategoryMostProducts {
  name: string;
  total_products: number;
}

export interface ProductByCategory {
  category_name: string;
  total_products: number;
}

export interface BestProductsSelling {
  product_name: string;
  units_sold: number;
  total_revenue: number;
}

export interface MostUsageColor {
  color_name: string;
  variant_total: number;
}

export interface MostSizeSelling {
  size_name: string;
  units_sold: number;
}

export interface SizesForType {
  size_type: string;
  total_sizes: number;
}
