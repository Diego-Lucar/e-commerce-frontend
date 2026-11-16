import { inject, Injectable } from '@angular/core';
import { ApiService } from './api.service';
import { Observable } from 'rxjs';
import { ProductVariant, ProductVariantPayload } from '../models/product-variant.model';

@Injectable({
  providedIn: 'root',
})
export class ProductVariantService {
  private readonly api = inject(ApiService);
  private readonly resource = 'products';

  getAllByProductId(productId: number): Observable<ProductVariant[]> {
    return this.api.get<ProductVariant[]>(`${this.resource}/${productId}/variants`);
  }

  create(productId: number, payload: ProductVariantPayload): Observable<ProductVariant> {
    return this.api.post<ProductVariant>(`${this.resource}/${productId}/variants`, payload);
  }

  update(
    productId: number,
    variantId: number,
    payload: ProductVariantPayload,
  ): Observable<ProductVariant> {
    return this.api.put<ProductVariant>(
      `${this.resource}/${productId}/variants/${variantId}`,
      payload,
    );
  }

  delete(productId: number, variantId: number): Observable<void> {
    return this.api.delete(`${this.resource}/${productId}/variants/${variantId}`);
  }
}
