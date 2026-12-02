import { Component, computed, inject } from '@angular/core';
import { DashboardService } from '../../../../core/services/dashboard.service';
import { DailySales } from '../../../../core/models/dashboard.metrics.model';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { ChartComponent } from 'ng-apexcharts';
import type {
  ApexAxisChartSeries,
  ApexChart,
  ApexDataLabels,
  ApexGrid,
  ApexLegend,
  ApexMarkers,
  ApexNoData,
  ApexResponsive,
  ApexStroke,
  ApexTooltip,
  ApexXAxis,
  ApexYAxis,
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

const DAY_LABEL_FORMATTER = new Intl.DateTimeFormat('es-ES', {
  day: '2-digit',
  month: 'short',
});

const LONG_DATE_FORMATTER = new Intl.DateTimeFormat('es-ES', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});

function formatCurrency(value: number): string {
  return `S/ ${CURRENCY_FORMATTER.format(value)}`;
}

function formatCompactCurrency(value: number): string {
  return `S/ ${COMPACT_CURRENCY_FORMATTER.format(value)}`;
}

function formatDayLabel(timestamp: number): string {
  return Number.isFinite(timestamp) ? DAY_LABEL_FORMATTER.format(timestamp) : '';
}

function formatLongDate(timestamp: number): string {
  return Number.isFinite(timestamp) ? LONG_DATE_FORMATTER.format(timestamp) : '';
}

/**
 * Interpreta las fechas `YYYY-MM-DD` del backend como fecha local para que el
 * eje no retroceda un día en zonas horarias negativas (p. ej. UTC-5).
 */
function parseLocalDate(value: string): number {
  const dateOnly = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (dateOnly) {
    const [, year, month, day] = dateOnly;
    return new Date(Number(year), Number(month) - 1, Number(day)).getTime();
  }
  return new Date(value).getTime();
}

@Component({
  imports: [HlmCardImports, ChartComponent, NgIcon],
  selector: 'app-line-chart',
  providers: [provideIcons({ lucideChartLine })],
  styles: ``,
  templateUrl: './line-chart.component.html',
})
export class LineChartComponent {
  private readonly dashboardService = inject(DashboardService);

  private readonly ventasDiarias = computed(
    () => this.dashboardService.metricsData()?.ventasDiarias,
  );

  /** Ventas diarias ordenadas cronológicamente y con la fecha ya convertida a timestamp local. */
  private readonly dailySales = computed<{ sale: DailySales; timestamp: number }[]>(() =>
    [...(this.ventasDiarias() ?? [])]
      .map((sale) => ({ sale, timestamp: parseLocalDate(sale.fecha) }))
      .filter(({ timestamp }) => Number.isFinite(timestamp))
      .sort((a, b) => a.timestamp - b.timestamp),
  );

  protected readonly hasDailySales = computed(() => this.dailySales().length > 0);

  protected readonly dailySalesSeries = computed<ApexAxisChartSeries>(() => [
    {
      name: 'Total vendido',
      data: this.dailySales().map(({ sale, timestamp }) => ({
        x: timestamp,
        y: sale.monto_total_vendido,
      })),
    },
  ]);

  protected readonly dailySalesChart: ApexChart = {
    type: 'line',
    height: 250,
    fontFamily: 'inherit',
    toolbar: { show: false },
    zoom: { enabled: false },
    animations: { enabled: true, speed: 450 },
    accessibility: {
      enabled: true,
      description: 'Evolución del monto total vendido por día.',
    },
  };

  protected readonly dailySalesColors = ['#618ACC'];

  protected readonly dailySalesStroke: ApexStroke = {
    curve: 'monotoneCubic',
    width: 2.5,
    lineCap: 'round',
  };

  protected readonly dailySalesMarkers = computed<ApexMarkers>(() => ({
    size: this.dailySales().length > 31 ? 0 : 4,
    strokeWidth: 2,
    strokeColors: '#FFFFFF',
    hover: { sizeOffset: 3 },
  }));

  protected readonly dailySalesGrid: ApexGrid = {
    borderColor: '#E4E4E7',
    strokeDashArray: 4,
    xaxis: { lines: { show: false } },
    yaxis: { lines: { show: true } },
    padding: { top: 8, right: 8, bottom: 0, left: 8 },
  };

  protected readonly dailySalesXAxis: ApexXAxis = {
    type: 'datetime',
    labels: {
      datetimeUTC: false,
      formatter: (value, timestamp) => formatDayLabel(timestamp ?? Number(value)),
      style: { colors: '#71717A', fontSize: '12px' },
    },
    axisBorder: { show: false },
    axisTicks: { show: false },
    tooltip: { enabled: false },
  };

  protected readonly dailySalesYAxis: ApexYAxis = {
    min: 0,
    forceNiceScale: true,
    labels: {
      formatter: (value) => formatCompactCurrency(value),
      style: { colors: '#71717A', fontSize: '12px' },
    },
  };

  protected readonly dailySalesTooltip: ApexTooltip = {
    x: { formatter: (value) => formatLongDate(Number(value)) },
    y: {
      formatter: (value) => (value == null ? 'Sin datos' : formatCurrency(value)),
      title: { formatter: () => 'Total vendido: ' },
    },
    marker: { show: true },
  };

  protected readonly dailySalesDataLabels: ApexDataLabels = { enabled: false };

  protected readonly dailySalesLegend: ApexLegend = { show: false };

  protected readonly dailySalesNoData: ApexNoData = {
    text: 'Aún no hay ventas registradas',
    align: 'center',
    verticalAlign: 'middle',
    style: { color: '#71717A', fontSize: '14px' },
  };

  protected readonly dailySalesResponsive: ApexResponsive[] = [
    {
      breakpoint: 640,
      options: {
        chart: { height: 240 },
        xaxis: { labels: { rotate: 0 } },
      },
    },
  ];
}
