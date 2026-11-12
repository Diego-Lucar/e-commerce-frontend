import { inject, Injectable } from '@angular/core';
import { ApiService } from './api.service';
import { Observable } from 'rxjs';
import { Size, SizePayload } from '../models/size.model';

@Injectable({
  providedIn: 'root',
})
export class SizeService {
  private readonly api = inject(ApiService);
  private readonly resource = 'sizes';

  getAll(): Observable<Size[]> {
    return this.api.get<Size[]>(this.resource);
  }

  getById(id: number): Observable<Size> {
    return this.api.get<Size>(`${this.resource}/${id}`);
  }

  create(payload: SizePayload): Observable<Size> {
    return this.api.post<Size>(this.resource, payload);
  }

  update(id: number, payload: SizePayload): Observable<Size> {
    return this.api.put<Size>(`${this.resource}/${id}`, payload);
  }

  delete(id: number): Observable<void> {
    return this.api.delete(`${this.resource}/${id}`);
  }
}
