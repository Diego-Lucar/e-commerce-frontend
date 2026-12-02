import { CurrencyPipe, DecimalPipe } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { DashboardService } from '../../../core/services/dashboard.service';
import { HlmButton } from '@spartan-ng/helm/button';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideChartLine,
  lucideClock,
  lucidePackageCheck,
  lucideReceipt,
  lucideRotateCw,
  lucideShoppingBag,
  lucideTrendingUp,
  lucideWallet,
} from '@ng-icons/lucide';
import { BarChartComponent } from './bar-chart/bar-chart.component';
import { LineChartComponent } from './line-chart/line-chart.component';
import { DonutChartComponent } from './donut-chart/donut-chart.component';

@Component({
  imports: [
    CurrencyPipe,
    DecimalPipe,
    HlmButton,
    HlmCardImports,
    NgIcon,
    BarChartComponent,
    LineChartComponent,
    DonutChartComponent,
  ],
  selector: 'app-admin-home',
  providers: [
    provideIcons({
      lucideChartLine,
      lucideClock,
      lucidePackageCheck,
      lucideReceipt,
      lucideRotateCw,
      lucideShoppingBag,
      lucideTrendingUp,
      lucideWallet,
    }),
  ],
  styles: ``,
  templateUrl: './admin-home.component.html',
})
export class AdminHomeComponent {
  private readonly dashboardService = inject(DashboardService);

  protected readonly loading = this.dashboardService.loadingMetrics;
  protected readonly error = this.dashboardService.errorMetrics;
  protected readonly metricsData = this.dashboardService.metricsData;

  protected readonly totalPedidos = computed(() => {
    const pedidos = this.metricsData()?.totalPorStatus;
    return (pedidos?.en_preparacion ?? 0) + (pedidos?.pendiente ?? 0);
  });

  ngOnInit() {
    this.dashboardService.loadMetricsDates();
  }

  protected reloadMetrics() {
    this.dashboardService.loadMetricsDates();
  }
}
