import { inject, Injectable } from '@angular/core';
import { ApiService } from './api.service';
import { Observable } from 'rxjs';
import { Color, ColorPayload } from '../models/color.model';

@Injectable({
  providedIn: 'root',
})
export class ColorService {
  private readonly api = inject(ApiService);
  private readonly resource = 'colors';

  getAll(): Observable<Color[]> {
    return this.api.get<Color[]>(this.resource);
  }

  getById(id: number): Observable<Color> {
    return this.api.get<Color>(`${this.resource}/${id}`);
  }

  create(payload: ColorPayload): Observable<Color> {
    return this.api.post<Color>(this.resource, payload);
  }

  update(id: number, payload: ColorPayload): Observable<Color> {
    return this.api.put<Color>(`${this.resource}/${id}`, payload);
  }

  delete(id: number): Observable<void> {
    return this.api.delete(`${this.resource}/${id}`);
  }
}
