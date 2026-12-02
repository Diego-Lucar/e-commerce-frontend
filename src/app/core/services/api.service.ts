import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { environment } from '../../../environments/environments';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class ApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = environment.apiUrl.replace(/\/$/, '');

  private url(path: string): string {
    return `${this.baseUrl}/${path.replace(/^\//, '')}`;
  }

  get<T>(path: string, params?: HttpParams): Observable<T> {
    return this.http.get<T>(this.url(path), { params });
  }

  /** POST genérico. Los POST de catálogo requieren JWT de ADMIN. */
  post<T>(path: string, body: unknown): Observable<T> {
    return this.http.post<T>(this.url(path), body);
  }

  /** PUT genérico. Requiere JWT de ADMIN. */
  put<T>(path: string, body: unknown): Observable<T> {
    return this.http.put<T>(this.url(path), body);
  }

  /** PATCH genérico. Requiere JWT de ADMIN. */
  patch<T>(path: string, body: unknown): Observable<T> {
    return this.http.patch<T>(this.url(path), body);
  }

  /** DELETE genérico. Requiere JWT de ADMIN. */
  delete(path: string): Observable<void> {
    return this.http.delete<void>(this.url(path));
  }

  /** Prueba de conexión: usa un endpoint GET público (no requiere JWT). */
  pingCatalog(): Observable<unknown> {
    return this.get('categories');
  }
}
