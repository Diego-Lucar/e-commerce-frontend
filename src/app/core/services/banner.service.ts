import { inject, Injectable, signal } from '@angular/core';
import { ApiService } from './api.service';
import { Observable } from 'rxjs';
import { Banner } from '../models/banner.model';
import { HttpClient, HttpParams } from '@angular/common/http';

@Injectable({
  providedIn: 'root',
})
export class BannerService {
  private http = inject(HttpClient);
  private readonly api = inject(ApiService);
  private readonly resource = 'banners';

  readonly banners = signal<Banner[]>([]);
  readonly loading = signal(false);
  readonly loadError = signal<string | null>(null);

  loadBanners(): void {
    this.loading.set(true);
    this.loadError.set(null);
    this.getAllBanners().subscribe({
      next: (banners) => {
        this.banners.set(banners.filter((banner) => banner.active));
        this.loading.set(false);
      },
      error: () => {
        this.loadError.set('No se pudieron cargar los banners.');
        this.loading.set(false);
      },
    });
  }

  getAllBanners(): Observable<Banner[]> {
    return this.api.get<Banner[]>(this.resource);
  }

  getById(id: number): Observable<Banner> {
    return this.api.get<Banner>(`${this.resource}/${id}`);
  }

  upload(file: File, mobileFile?: File | null): Observable<Banner> {
    const formData = new FormData();
    formData.append('file', file);
    if (mobileFile) {
      formData.append('mobileFile', mobileFile);
    }
    return this.api.post<Banner>(this.resource, formData);
  }

  updateMobileImage(id: number, file: File): Observable<Banner> {
    const formData = new FormData();
    formData.append('mobileFile', file);
    return this.api.put<Banner>(`${this.resource}/${id}`, formData);
  }

  changeStatus(id: number, active: boolean): Observable<Banner> {
    const params = new HttpParams().set('active', active);

    return this.http.patch<Banner>(
      `http://localhost:8080/api/${this.resource}/${id}/active`,
      null,
      { params },
    );
  }

  delete(id: number): Observable<void> {
    return this.api.delete(`${this.resource}/${id}`);
  }
}
