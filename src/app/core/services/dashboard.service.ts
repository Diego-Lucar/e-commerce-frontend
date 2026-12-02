import { inject, Injectable, signal } from '@angular/core';
import { ApiService } from './api.service';
import { SummaryResponseDTO } from '../models/dashboard.model';
import { MetricsResponseDTO } from '../models/dashboard.metrics.model';

@Injectable({
  providedIn: 'root',
})
export class DashboardService {
  private readonly api = inject(ApiService);
  private readonly resource = 'admin/dashboard';

  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  readonly loadingMetrics = signal(false);
  readonly errorMetrics = signal<string | null>(null);
  readonly summaryData = signal<SummaryResponseDTO | null>(null);
  readonly metricsData = signal<MetricsResponseDTO | null>(null);

  getSummaryDates() {
    return this.api.get<SummaryResponseDTO>(`${this.resource}/summary`);
  }

  getMetricsDates() {
    return this.api.get<MetricsResponseDTO>(`${this.resource}/metrics`);
  }

  loadSummaryDates() {
    this.loading.set(true);
    this.error.set(null);
    this.getSummaryDates().subscribe({
      next: (data) => {
        this.summaryData.set(data);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.error.set('Error al cargar el resumen del dashboard');
      },
    });
  }

  loadMetricsDates() {
    this.loadingMetrics.set(true);
    this.errorMetrics.set(null);
    this.getMetricsDates().subscribe({
      next: (data) => {
        this.metricsData.set(data);
        this.loadingMetrics.set(false);
      },
      error: () => {
        this.loadingMetrics.set(false);
        this.errorMetrics.set('Error al cargar las métricas del dashboard');
      },
    });
  }
}
