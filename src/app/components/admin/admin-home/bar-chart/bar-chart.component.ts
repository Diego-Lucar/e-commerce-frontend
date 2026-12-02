import { Component, computed, inject } from '@angular/core';
import { DashboardService } from '../../../../core/services/dashboard.service';
import { MostSalesProducts } from '../../../../core/models/dashboard.metrics.model';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { ChartComponent } from 'ng-apexcharts';
import type {
  ApexAxisChartSeries,
  ApexChart,
  ApexDataLabels,
  ApexGrid,
  ApexPlotOptions,
  ApexTooltip,
  ApexXAxis,
} from 'apexcharts';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideChartLine } from '@ng-icons/lucide';

const CURRENCY_FORMATTER = new Intl.NumberFormat('en-US', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const COMPACT_CURRENCY_FORMATTER = new Intl.NumberFormat('en-US', {
  notation: 'compact',
  maximumFractionDigits: 1,
});

function formatCurrency(value: number): string {
  return `S/ ${CURRENCY_FORMATTER.format(value)}`;
}

function formatCompactCurrency(value: number): string {
  return `S/ ${COMPACT_CURRENCY_FORMATTER.format(value)}`;
}

@Component({
  imports: [HlmCardImports, ChartComponent, NgIcon],
  selector: 'app-bar-chart',
  providers: [provideIcons({ lucideChartLine })],
  styles: ``,
  templateUrl: './bar-chart.component.html',
})
export class BarChartComponent {
  private readonly dashboardService = inject(DashboardService);

  private readonly productosMasVendidos = computed(
    () => this.dashboardService.metricsData()?.productosMasVendidos,
  );

  private readonly orderedBestSellingProducts = computed<MostSalesProducts[]>(() =>
    [...(this.productosMasVendidos() ?? [])].sort(
      (productA, productB) => productB.monto_vendido - productA.monto_vendido,
    ),
  );

  protected readonly hasBestSellingProducts = computed(
    () => this.orderedBestSellingProducts().length > 0,
  );

  protected readonly bestSellingProductsSeries = computed<ApexAxisChartSeries>(() => [
    {
      name: 'Monto vendido',
      data: this.orderedBestSellingProducts().map((product) => product.monto_vendido),
    },
  ]);

  protected readonly bestSellingProductsChart = computed<ApexChart>(() => ({
    type: 'bar',
    height: Math.max(280, this.orderedBestSellingProducts().length * 44 + 48),
    fontFamily: 'inherit',
    toolbar: { show: false },
    zoom: { enabled: false },
    animations: { enabled: true, speed: 450 },
    accessibility: {
      enabled: true,
      description: 'Monto vendido por producto, ordenado de mayor a menor.',
    },
  }));

  protected readonly bestSellingProductsPlotOptions: ApexPlotOptions = {
    bar: {
      horizontal: true,
      borderRadius: 4,
      borderRadiusApplication: 'end',
      barHeight: '60%',
    },
  };

  protected readonly bestSellingProductsColors = ['#1406C4'];

  protected readonly bestSellingProductsGrid: ApexGrid = {
    borderColor: '#E4E4E7',
    strokeDashArray: 4,
    xaxis: { lines: { show: true } },
    yaxis: { lines: { show: false } },
    padding: { top: 0, right: 12, bottom: 0, left: 8 },
  };

  protected readonly bestSellingProductsXAxis = computed<ApexXAxis>(() => ({
    categories: this.orderedBestSellingProducts().map((product) => product.nombre_producto),
    labels: { style: { colors: '#71717A', fontSize: '12px' } },
    axisBorder: { show: false },
    axisTicks: { show: false },
  }));

  protected readonly bestSellingProductsTooltip: ApexTooltip = {
    y: {
      formatter: (value) => (value == null ? 'Sin datos' : formatCurrency(value)),
      title: { formatter: () => 'Monto vendido: ' },
    },
  };

  protected readonly bestSellingProductsDataLabels: ApexDataLabels = {
    enabled: true,
    formatter: (value) => formatCompactCurrency(Number(value)),
    style: { colors: ['#FFFFFF'], fontSize: '11px', fontWeight: 600 },
  };
}
