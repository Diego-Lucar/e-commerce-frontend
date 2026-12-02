import { inject, Injectable } from '@angular/core';
import { ApiService } from './api.service';
import {
  canTransition,
  OrderResponse,
  OrderStatus,
  OrderStatusPayload,
} from '../models/order/order.model';
import { Observable, throwError } from 'rxjs';
import { HttpParams } from '@angular/common/http';
import { error } from 'node:console';

@Injectable({
  providedIn: 'root',
})
export class AdminOrderService {
  private readonly api = inject(ApiService);
  private readonly resource = 'admin/orders';

  getAllOrders(status?: OrderStatus): Observable<OrderResponse[]> {
    const params = status ? new HttpParams().set('status', status) : undefined;
    return this.api.get<OrderResponse[]>(this.resource, params);
  }

  updateOrderStatus(orderId: number, currentStatus: OrderStatus ,newStatus: OrderStatus, payload: OrderStatusPayload): Observable<OrderResponse> {
    if (!canTransition(currentStatus, newStatus)) {
      return throwError(
        () => new Error('Transicion no permitida')
      );
    }
    return this.api.patch<OrderResponse>(`${this.resource}/${orderId}/status`, payload);
  }
}
