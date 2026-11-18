import { inject, Injectable } from '@angular/core';
import { ApiService } from './api.service';
import { Address, AddressPayload } from '../models/address.model';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class AddressService {
  private readonly api = inject(ApiService);
  private readonly resource = 'users';

  findAll(userId: number): Observable<Address[]> {
    return this.api.get(`${this.resource}/${userId}/addresses`);
  }

  findById(userId: number, addressId: number): Observable<Address> {
    return this.api.get(`${this.resource}/${userId}/addresses/${addressId}`);
  }

  create(userId: number, payload: AddressPayload): Observable<Address> {
    return this.api.post(`${this.resource}/${userId}/addresses`, payload);
  }

  update(userId: number, addressId: number, payload: AddressPayload): Observable<Address> {
    return this.api.put(`${this.resource}/${userId}/addresses/${addressId}`, payload);
  }

  delete(userId: number, addressId: number): Observable<void> {
    return this.api.delete(`${this.resource}/${userId}/addresses/${addressId}`);
  }
}