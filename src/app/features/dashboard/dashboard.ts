import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CurrencyPipe, DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { NgxEchartsDirective, provideEchartsCore } from 'ngx-echarts';
import * as echarts from 'echarts';
import type { EChartsCoreOption } from 'echarts';
import {
  CategorySalesPoint,
  DailySalesPoint,
  DashboardService,
  SalesPeriod,
} from '../../core/services/dashboard.service';
import { TimezoneService } from '../../core/services/timezone.service';
import { LoadingStateComponent } from '../../shared/components/loading-state/loading-state';

@Component({
  selector: 'app-dashboard',
  imports: [CurrencyPipe, DecimalPipe, RouterLink, NgxEchartsDirective, LoadingStateComponent],
  providers: [provideEchartsCore({ echarts })],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
})
export class DashboardComponent implements OnInit {
  private readonly dashboardService = inject(DashboardService);
  private readonly timezoneService = inject(TimezoneService);

  readonly isLoading = signal(true);
  readonly selectedPeriod = signal<SalesPeriod>('7d');

  private readonly summary = this.dashboardService.summary;

  ngOnInit(): void {
    this.fetchDashboard(this.selectedPeriod());
  }

  private fetchDashboard(period: SalesPeriod): void {
    this.dashboardService
      .loadDashboard(period, this.timezoneService.timezone())
      .subscribe({
        next: () => this.isLoading.set(false),
        error: () => this.isLoading.set(false),
      });
  }

  readonly revenueThisMonth = computed(() => this.summary()?.revenueThisMonth ?? 0);
  readonly revenueMonthChangePercent = computed(() => this.summary()?.revenueMonthChangePercent ?? 0);
  readonly ordersThisMonth = computed(() => this.summary()?.ordersThisMonth ?? 0);
  readonly ordersMonthChangePercent = computed(() => this.summary()?.ordersMonthChangePercent ?? 0);
  readonly activeProductsCount = computed(() => this.summary()?.activeProductsCount ?? 0);
  readonly totalProductsCount = computed(() => this.summary()?.totalProductsCount ?? 0);
  readonly totalCategoriesCount = computed(() => this.summary()?.totalCategoriesCount ?? 0);

  readonly activePerformanceSeries = computed<DailySalesPoint[]>(
    () => this.summary()?.performanceSeries ?? []
  );
  readonly periodRevenue = computed(() => this.summary()?.periodRevenue ?? 0);
  readonly periodOrders = computed(() => this.summary()?.periodOrders ?? 0);
  readonly periodChangePercent = computed(() => this.summary()?.periodChangePercent ?? 0);

  readonly periodComparisonLabel = computed(() => {
    switch (this.selectedPeriod()) {
      case '7d':
        return 'vs previous 7 days';
      case '30d':
        return 'vs previous 30 days';
      case '90d':
        return 'vs previous 90 days';
    }
  });

  setPeriod(period: SalesPeriod): void {
    if (this.selectedPeriod() === period) return;
    this.selectedPeriod.set(period);
    this.fetchDashboard(period);
  }

  readonly salesPerformanceOptions = computed<EChartsCoreOption>(() => {
    const seriesData = this.activePerformanceSeries();
    const labels = seriesData.map((d) => d.dateLabel);
    const values = seriesData.map((d) => d.revenue);

    return {
      tooltip: {
        trigger: 'axis',
        backgroundColor: '#FFFFFF',
        borderColor: '#E2E8F0',
        borderWidth: 1,
        padding: [10, 14],
        textStyle: {
          color: '#1E293B',
          fontSize: 13,
          fontFamily: 'Inter, system-ui, sans-serif',
        },
        formatter: (params: unknown) => {
          const arr = Array.isArray(params) ? params : [params];
          const first = arr[0] as { dataIndex?: number; name?: string } | undefined;
          const idx = first?.dataIndex ?? 0;
          const pt = seriesData[idx];
          if (!pt) return '';
          const formattedRev = `$${pt.revenue.toLocaleString('en-US', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })}`;
          return `
            <div style="font-weight:600;margin-bottom:4px;color:#0F172A;">${pt.dateLabel}</div>
            <div style="display:flex;align-items:center;gap:8px;">
              <span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:#3974B9;"></span>
              <span style="color:#64748B;">Revenue:</span>
              <strong style="color:#1E293B;">${formattedRev}</strong>
            </div>
            <div style="color:#64748B;margin-top:2px;padding-left:16px;">Orders: <strong style="color:#1E293B;">${pt.orders}</strong></div>
          `;
        },
      },
      grid: {
        top: 20,
        right: 20,
        bottom: 28,
        left: 58,
      },
      xAxis: {
        type: 'category',
        data: labels,
        boundaryGap: false,
        axisLine: {
          lineStyle: { color: '#E2E8F0' },
        },
        axisTick: { show: false },
        axisLabel: {
          color: '#64748B',
          fontSize: 12,
          margin: 12,
        },
      },
      yAxis: {
        type: 'value',
        splitLine: {
          lineStyle: {
            color: '#E2E8F0',
            type: 'dashed',
          },
        },
        axisLabel: {
          color: '#64748B',
          fontSize: 12,
          formatter: (val: number) => `$${val.toLocaleString('en-US')}`,
        },
      },
      series: [
        {
          name: 'Revenue',
          type: 'line',
          smooth: true,
          symbol: 'circle',
          symbolSize: 7,
          data: values,
          lineStyle: {
            color: '#3974B9',
            width: 2.5,
          },
          itemStyle: {
            color: '#3974B9',
            borderColor: '#FFFFFF',
            borderWidth: 2,
          },
          areaStyle: {
            color: 'rgba(57, 116, 185, 0.08)',
          },
        },
      ],
    };
  });

  readonly categorySalesMetrics = computed<CategorySalesPoint[]>(
    () => this.summary()?.categoryBreakdown ?? []
  );

  readonly topCategoriesForChart = computed(() =>
    this.categorySalesMetrics().slice(0, 6)
  );

  readonly salesByCategoryOptions = computed<EChartsCoreOption>(() => {
    const items = [...this.topCategoriesForChart()].reverse();
    const names = items.map((i) => i.categoryName);
    const values = items.map((i) => i.revenue);

    return {
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
        backgroundColor: '#FFFFFF',
        borderColor: '#E2E8F0',
        borderWidth: 1,
        padding: [10, 14],
        textStyle: {
          color: '#1E293B',
          fontSize: 13,
          fontFamily: 'Inter, system-ui, sans-serif',
        },
        formatter: (params: unknown) => {
          const arr = Array.isArray(params) ? params : [params];
          const first = arr[0] as { dataIndex?: number } | undefined;
          const idx = first?.dataIndex ?? 0;
          const item = items[idx];
          if (!item) return '';
          const formattedRev = `$${item.revenue.toLocaleString('en-US', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })}`;
          return `
            <div style="font-weight:600;margin-bottom:4px;color:#0F172A;">${item.categoryName}</div>
            <div>Revenue: <strong>${formattedRev}</strong> (${item.percentage}%)</div>
            <div style="color:#64748B;margin-top:2px;">Units Sold: <strong style="color:#1E293B;">${item.unitsSold}</strong></div>
          `;
        },
      },
      grid: {
        top: 10,
        right: 28,
        bottom: 24,
        left: 120,
      },
      xAxis: {
        type: 'value',
        splitLine: {
          lineStyle: { color: '#E2E8F0', type: 'dashed' },
        },
        axisLabel: {
          color: '#64748B',
          fontSize: 11,
          formatter: (val: number) => `$${val}`,
        },
      },
      yAxis: {
        type: 'category',
        data: names,
        axisLine: { show: false },
        axisTick: { show: false },
        axisLabel: {
          color: '#1E293B',
          fontSize: 12,
          fontWeight: 500,
        },
      },
      series: [
        {
          name: 'Category Revenue',
          type: 'bar',
          barWidth: 16,
          data: values,
          itemStyle: {
            color: '#3974B9',
            borderRadius: [0, 4, 4, 0],
          },
        },
      ],
    };
  });
}
