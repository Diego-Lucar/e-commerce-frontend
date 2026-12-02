import { OrderItemPayload, OrderItemResponse } from './order-item.model';

export type OrderStatus = 'PENDIENTE' | 'EN_PREPARACION' | 'TERMINADO' | 'EXPIRADO' | 'CANCELADO';

export interface OrderResponse {
  id: number;
  orderNumber: string;
  status: OrderStatus;
  total: number;
  createdAt: string;
  expiresAt: string;
  completedAt: string | null;
  customer: CustomerInfo;
  delivery: DeliveryInfo;
  items: OrderItemResponse[];
  whatsappUrl: string;
}

export interface OrderPayload {
  addressId: number;
  orderItems: OrderItemPayload[];
}

export interface OrderStatusPayload {
  status: OrderStatus;
}

export interface CustomerInfo {
  name: string;
  phone: string;
  email: string;
}

export interface DeliveryInfo {
  street: string;
  district: string;
  province: string;
  department: string;
}

export const ALLOWED_TRANSITIONS: Record<OrderStatus, readonly OrderStatus[]> = {
  PENDIENTE: ['EN_PREPARACION', 'CANCELADO'],
  EN_PREPARACION: ['TERMINADO', 'CANCELADO'],
  TERMINADO: [],
  EXPIRADO: [],
  CANCELADO: [],
};
export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  PENDIENTE: 'Pendiente',
  EN_PREPARACION: 'En preparación',
  TERMINADO: 'Terminado',
  EXPIRADO: 'Expirado',
  CANCELADO: 'Cancelado',
};

export function getAllowedTransitions(current: OrderStatus): readonly OrderStatus[]{
  return ALLOWED_TRANSITIONS[current] ?? [];
}

export function canTransition(from: OrderStatus , to: OrderStatus): boolean {
  return getAllowedTransitions(from).includes(to);
}