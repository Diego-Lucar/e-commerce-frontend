import { Component, computed, inject } from '@angular/core';
import { DashboardService } from '../../../../core/services/dashboard.service';
import { SalesForCategory } from '../../../../core/models/dashboard.metrics.model';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { ChartComponent } from 'ng-apexcharts';
import type {
  ApexChart,
  ApexDataLabels,
  ApexNonAxisChartSeries,
  ApexPlotOptions,
  ApexTooltip,
} from 'apexcharts';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideChartLine } from '@ng-icons/lucide';

const PERCENTAGE_FORMATTER = new Intl.NumberFormat('es-PE', {
  maximumFractionDigits: 1,
});

function formatPercentage(value: number): string {
  return `${PERCENTAGE_FORMATTER.format(value)}%`;
}

@Component({
  imports: [HlmCardImports, ChartComponent, NgIcon],
  selector: 'app-donut-chart',
  providers: [provideIcons({ lucideChartLine })],
  styles: ``,
  templateUrl: './donut-chart.component.html',
})
export class DonutChartComponent {
  private readonly dashboardService = inject(DashboardService);

  private readonly salesByCategory = computed<SalesForCategory[]>(() =>
    [...(this.dashboardService.metricsData()?.ventasPorCategorias ?? [])].sort(
      (categoryA, categoryB) => categoryB.porcentaje_venta - categoryA.porcentaje_venta,
    ),
  );

  protected readonly hasSalesByCategory = computed(
    () =>
      this.salesByCategory().length > 0 &&
      this.salesByCategory().some((category) => category.porcentaje_venta > 0),
  );

  protected readonly salesByCategorySeries = computed<ApexNonAxisChartSeries>(() =>
    this.salesByCategory().map((category) => category.porcentaje_venta),
  );

  protected readonly salesByCategoryLabels = computed(() =>
    this.salesByCategory().map((category) => category.categoria),
  );

  protected readonly categoryColors = [
    '#8A2846',
    '#618ACC',
    '#D69A2D',
    '#3B8A72',
    '#8E6AB8',
    '#D75A61',
  ];

  protected readonly salesByCategoryChart: ApexChart = {
    type: 'donut',
    height: 260,
    fontFamily: 'inherit',
    toolbar: { show: false },
    animations: { enabled: true, speed: 450 },
    accessibility: {
      enabled: true,
      description: 'Distribución porcentual de las ventas por categoría.',
    },
  };

  protected readonly salesByCategoryPlotOptions: ApexPlotOptions = {
    pie: {
      donut: {
        size: '68%',
      },
    },
  };

  protected readonly salesByCategoryDataLabels: ApexDataLabels = {
    enabled: false,
  };

  protected readonly salesByCategoryTooltip: ApexTooltip = {
    y: {
      formatter: (value) => (value == null ? 'Sin datos' : formatPercentage(value)),
    },
  };

  protected formatPercentage(value: number): string {
    return formatPercentage(value);
  }
}
