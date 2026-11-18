import { inject, Injectable } from '@angular/core';
import { ApiService } from './api.service';
import { Observable } from 'rxjs';
import { Product } from '../models/product.model';
import { environment } from '../../../environments/environments';
import { ProductDetail } from '../models/product-detail.model';

@Injectable({
  providedIn: 'root',
})
export class ProductService {
  private readonly api = inject(ApiService);
  private readonly resource = 'products';
  private readonly baseUrl = environment.apiUrl.replace(/\/$/, '');

  imageUrl(imageId: number): string {
    return `${this.baseUrl}/images/${imageId}/content`;
  }

  getAll(): Observable<Product[]> {
    return this.api.get<Product[]>(this.resource);
  }

  getById(id: number): Observable<Product> {
    return this.api.get<Product>(`${this.resource}/${id}`);
  }

  create(formData: FormData): Observable<Product> {
    return this.api.post<Product>(this.resource, formData);
  }

  update(id: number, formData: FormData): Observable<Product> {
    return this.api.put<Product>(`${this.resource}/${id}`, formData);
  }

  delete(id: number): Observable<void> {
    return this.api.delete(`${this.resource}/${id}`);
  }

  getDetail(productId: number): Observable<ProductDetail>{
    return this.api.get<ProductDetail>(`${this.resource}/${productId}/detail`);
  }
}
