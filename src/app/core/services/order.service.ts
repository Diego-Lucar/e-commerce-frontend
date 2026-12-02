import { inject, Injectable } from '@angular/core';
import { ApiService } from './api.service';
import { Observable } from 'rxjs';
import { OrderPayload, OrderResponse } from '../models/order/order.model';
import { OrderPreviewPayload, OrderPreviewResponse } from '../models/order/order-preview.model';

@Injectable({
  providedIn: 'root',
})
export class OrderService {
  private readonly api = inject(ApiService);
  private readonly resource = 'orders';

  createOrder(request: OrderPayload): Observable<OrderResponse> {
    return this.api.post<OrderResponse>(this.resource, request);
  }

  previewOrder(request: OrderPreviewPayload): Observable<OrderPreviewResponse> {
    return this.api.post<OrderPreviewResponse>(`${this.resource}/preview`, request);
  }

  getMyOrders(): Observable<OrderResponse[]> {
    return this.api.get<OrderResponse[]>(`${this.resource}/my`);
  }

  getMyOrderById(orderId: number): Observable<OrderResponse> {
    return this.api.get<OrderResponse>(`${this.resource}/my/${orderId}`);
  }
}
