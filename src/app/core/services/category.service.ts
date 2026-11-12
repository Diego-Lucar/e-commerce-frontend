import { inject, Injectable } from '@angular/core';
import { ApiService } from './api.service';
import { Observable } from 'rxjs';
import {
  Category,
  CategoryPayload,
  CategoryUpdatePayload,
} from '../models/category.model';

@Injectable({
  providedIn: 'root',
})
export class CategoryService {
  private readonly api = inject(ApiService);
  private readonly resource = 'categories';

  getAllCategories(): Observable<Category[]> {
    return this.api.get<Category[]>(this.resource);
  }

  getCategoryById(id: number): Observable<Category> {
    return this.api.get<Category>(`${this.resource}/${id}`);
  }

  createCategory(payload: CategoryPayload): Observable<Category> {
    return this.api.post<Category>(this.resource, payload);
  }

  updateCategory(id: number, payload: CategoryUpdatePayload): Observable<Category> {
    return this.api.put<Category>(`${this.resource}/${id}`, payload);
  }

  deleteCategory(id: number): Observable<void> {
    return this.api.delete(`${this.resource}/${id}`);
  }
  
}
