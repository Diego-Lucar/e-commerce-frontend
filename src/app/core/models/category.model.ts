import { SubCategory, SubCategoryPayload } from "./subcategoy.model";

export interface CategoryPayload{
    name: string;
    subCategories : SubCategoryPayload[] | null; 
}

export interface CategoryUpdatePayload {
    name: string;
}

export interface Category{
    id: number;
    name: string;
    subCategories: SubCategory[];
}

export interface CategoryInfo{
    id:number;
    name: string;
}

