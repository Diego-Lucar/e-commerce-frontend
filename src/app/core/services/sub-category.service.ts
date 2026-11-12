import { inject, Injectable } from '@angular/core';
import { ApiService } from './api.service';
import { Observable } from 'rxjs';
import { SubCategory, SubCategoryPayload } from '../models/subcategoy.model';

@Injectable({
  providedIn: 'root',
})
export class SubCategoryService {
  private readonly api = inject(ApiService);
  private readonly resource = 'categories';

  getAllSubByCategoryId(categoryId: number): Observable<SubCategory[]> {
    return this.api.get<SubCategory[]>(`${this.resource}/${categoryId}/subcategories`);
  }

  createSubCategory(categoryId: number, payload: SubCategoryPayload): Observable<SubCategory> {
    return this.api.post<SubCategory>(`${this.resource}/${categoryId}/subcategories`, payload);
  }

  updateSubCategory(
    catId: number,
    subcatId: number,
    payload: SubCategoryPayload,
  ): Observable<SubCategory> {
    return this.api.put<SubCategory>(
      `${this.resource}/${catId}/subcategories/${subcatId}`,
      payload,
    );
  }

  deleteSubCategory(catId: number, subCatId: number): Observable<void> {
    return this.api.delete(`${this.resource}/${catId}/subcategories/${subCatId}`);
  }
}
