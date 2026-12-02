import { Injectable } from '@angular/core';
import { toast } from '@spartan-ng/brain/sonner';

@Injectable({
  providedIn: 'root',
})
export class NotificationService {
  created(entity = 'registro'): void {
    this.success('Creación exitosa', `El ${entity} se creó correctamente.`);
  }

  updated(entity = 'registro'): void {
    this.success('Actualización exitosa', `El ${entity} se actualizó correctamente.`);
  }

  deleted(entity = 'registro'): void {
    this.success('Eliminación exitosa', `El ${entity} se eliminó correctamente.`);
  }

  addedToCart(productName: string): void {
    this.success('Añadido a la cesta', `${productName} ya está en tu cesta.`);
  }

  orderCreated(orderNumber: string): void {
    this.success('Pedido registrado', `Tu pedido ${orderNumber} quedó reservado por 6 horas.`);
  }

  error(message: string): void {
    toast.error(message, {
      position: 'top-right',
    });
  }

  private success(title: string, description: string): void {
    toast.success(title, {
      description,
      position: 'top-right',
      action: {
        label: 'Cerrar',
        onClick: () => undefined
      }
    });
  }
}
