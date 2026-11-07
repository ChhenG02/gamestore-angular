import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CurrencyPipe, DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { NgxEchartsDirective, provideEchartsCore } from 'ngx-echarts';
import * as echarts from 'echarts/core';
import { EChartsCoreOption } from 'echarts/core';
import { LineChart, BarChart } from 'echarts/charts';
import { GridComponent, TooltipComponent } from 'echarts/components';
import { CanvasRenderer } from 'echarts/renderers';
import { SalesService } from '../../core/services/sales.service';
import { ProductService } from '../../core/services/product.service';
import { CategoryService } from '../../core/services/category.service';
import { LoadingStateComponent } from '../../shared/components/loading-state/loading-state';

// Register required ECharts modules for tree-shaking
echarts.use([LineChart, BarChart, GridComponent, TooltipComponent, CanvasRenderer]);

export type SalesPeriod = '7d' | '30d' | '90d';

export interface DailySalesPoint {
  dateLabel: string;
  revenue: number;
  orders: number;
}

export interface CategorySalesMetric {
  categoryId: string;
  categoryName: string;
  revenue: number;
  unitsSold: number;
  percentage: number;
}

@Component({
  selector: 'app-dashboard',
  imports: [CurrencyPipe, DecimalPipe, RouterLink, NgxEchartsDirective, LoadingStateComponent],
  providers: [provideEchartsCore({ echarts })],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
})
export class DashboardComponent implements OnInit {
  private readonly salesService = inject(SalesService);
  private readonly productService = inject(ProductService);
  private readonly categoryService = inject(CategoryService);

  readonly isLoading = signal(true);

  ngOnInit(): void {
    this.categoryService.loadCategories().subscribe({ error: () => {} });
    this.productService.loadProducts().subscribe({
      next: () => this.isLoading.set(false),
      error: () => this.isLoading.set(false),
    });
  }

  // Selected period for Chart One (Sales Performance)
  readonly selectedPeriod = signal<SalesPeriod>('7d');

  // Extra revenue & orders added dynamically during the current session (beyond initial 4 mock sales)
  private readonly sessionAddedStats = computed(() => {
    const completedSales = this.salesService
      .sales()
      .filter((s) => s.status === 'Completed');
    const baselineRevenue = 514.93; // Sum of the 4 initial mock sales
    const currentTotal = completedSales.reduce((sum, s) => sum + s.total, 0);
    const extraRevenue = Math.max(0, Math.round((currentTotal - baselineRevenue) * 100) / 100);
    const extraOrders = Math.max(0, completedSales.length - 4);
    return { extraRevenue, extraOrders };
  });

  // ==========================================================================
  // 1. Dashboard KPI Cards (Monthly & Active Catalog Metrics)
  // ==========================================================================
  private readonly baseRevenueThisMonth = 8420.5;
  private readonly previousMonthRevenue = 7335.0;

  private readonly baseOrdersThisMonth = 118;
  private readonly previousMonthOrders = 104;

  readonly revenueThisMonth = computed(
    () => this.baseRevenueThisMonth + this.sessionAddedStats().extraRevenue
  );

  readonly revenueMonthChangePercent = computed(() => {
    const diff = this.revenueThisMonth() - this.previousMonthRevenue;
    return Math.round((diff / this.previousMonthRevenue) * 1000) / 10;
  });

  readonly ordersThisMonth = computed(
    () => this.baseOrdersThisMonth + this.sessionAddedStats().extraOrders
  );

  readonly ordersMonthChangePercent = computed(() => {
    const diff = this.ordersThisMonth() - this.previousMonthOrders;
    return Math.round((diff / this.previousMonthOrders) * 1000) / 10;
  });

  readonly activeProductsCount = computed(
    () => this.productService.products().filter((p) => p.status === 'ACTIVE').length
  );

  readonly totalProductsCount = computed(
    () => this.productService.products().length
  );

  readonly totalCategoriesCount = computed(
    () => this.categoryService.categories().length
  );

  // ==========================================================================
  // 2. Chart One — Sales Performance (Line Chart: 7d / 30d / 90d)
  // ==========================================================================
  private readonly series7d: DailySalesPoint[] = [
    { dateLabel: 'Oct 28', revenue: 310.0, orders: 4 },
    { dateLabel: 'Oct 29', revenue: 445.5, orders: 6 },
    { dateLabel: 'Oct 30', revenue: 389.95, orders: 5 },
    { dateLabel: 'Oct 31', revenue: 620.4, orders: 9 },
    { dateLabel: 'Nov 01', revenue: 540.99, orders: 7 },
    { dateLabel: 'Nov 02', revenue: 679.96, orders: 9 },
    { dateLabel: 'Nov 03', revenue: 484.98, orders: 6 },
  ];

  private readonly series30d: DailySalesPoint[] = [
    { dateLabel: 'Oct 06', revenue: 480.0, orders: 7 },
    { dateLabel: 'Oct 09', revenue: 615.5, orders: 9 },
    { dateLabel: 'Oct 12', revenue: 530.25, orders: 8 },
    { dateLabel: 'Oct 15', revenue: 790.8, orders: 11 },
    { dateLabel: 'Oct 18', revenue: 910.4, orders: 13 },
    { dateLabel: 'Oct 21', revenue: 685.0, orders: 10 },
    { dateLabel: 'Oct 24', revenue: 845.6, orders: 12 },
    { dateLabel: 'Oct 27', revenue: 960.2, orders: 14 },
    { dateLabel: 'Oct 30', revenue: 1120.75, orders: 16 },
    { dateLabel: 'Nov 03', revenue: 1482.0, orders: 18 },
  ];

  private readonly series90d: DailySalesPoint[] = [
    { dateLabel: 'Aug W2', revenue: 1640.0, orders: 24 },
    { dateLabel: 'Aug W4', revenue: 1890.5, orders: 27 },
    { dateLabel: 'Sep W1', revenue: 1750.25, orders: 25 },
    { dateLabel: 'Sep W2', revenue: 2120.8, orders: 30 },
    { dateLabel: 'Sep W3', revenue: 1980.4, orders: 28 },
    { dateLabel: 'Sep W4', revenue: 2340.0, orders: 33 },
    { dateLabel: 'Oct W1', revenue: 2190.6, orders: 31 },
    { dateLabel: 'Oct W2', revenue: 2480.2, orders: 35 },
    { dateLabel: 'Oct W3', revenue: 2610.75, orders: 37 },
    { dateLabel: 'Oct W4', revenue: 2890.4, orders: 41 },
    { dateLabel: 'Nov W1', revenue: 3145.5, orders: 44 },
  ];

  private readonly previousPeriodTotals: Record<SalesPeriod, number> = {
    '7d': 3085.0,
    '30d': 7335.0,
    '90d': 21450.0,
  };

  readonly activePerformanceSeries = computed<DailySalesPoint[]>(() => {
    const period = this.selectedPeriod();
    const { extraRevenue, extraOrders } = this.sessionAddedStats();
    const base =
      period === '7d'
        ? this.series7d
        : period === '30d'
          ? this.series30d
          : this.series90d;

    return base.map((point, index) => {
      if (index === base.length - 1) {
        return {
          ...point,
          revenue: Math.round((point.revenue + extraRevenue) * 100) / 100,
          orders: point.orders + extraOrders,
        };
      }
      return point;
    });
  });

  readonly periodRevenue = computed(() =>
    this.activePerformanceSeries().reduce((sum, pt) => sum + pt.revenue, 0)
  );

  readonly periodOrders = computed(() =>
    this.activePerformanceSeries().reduce((sum, pt) => sum + pt.orders, 0)
  );

  readonly periodChangePercent = computed(() => {
    const prev = this.previousPeriodTotals[this.selectedPeriod()];
    const current = this.periodRevenue();
    return Math.round(((current - prev) / prev) * 1000) / 10;
  });

  readonly periodComparisonLabel = computed(() => {
    const p = this.selectedPeriod();
    if (p === '7d') return 'vs previous 7 days';
    if (p === '30d') return 'vs previous 30 days';
    return 'vs previous 90 days';
  });

  readonly salesPerformanceOptions = computed<EChartsCoreOption>(() => {
    const points = this.activePerformanceSeries();
    const labels = points.map((p) => p.dateLabel);
    const values = points.map((p) => p.revenue);

    return {
      color: ['#3974B9'],
      tooltip: {
        trigger: 'axis',
        backgroundColor: '#FFFFFF',
        borderColor: '#E2E8F0',
        borderWidth: 1,
        textStyle: {
          color: '#1E293B',
          fontSize: 12,
        },
        formatter: (params: unknown) => {
          const list = Array.isArray(params) ? params : [params];
          const first = list[0] as { dataIndex?: number } | undefined;
          const idx = first?.dataIndex ?? 0;
          const pt = points[idx];
          if (!pt) return '';
          const formattedRev = pt.revenue.toLocaleString('en-US', {
            style: 'currency',
            currency: 'USD',
          });
          return `
            <div style="font-weight:600;color:#1E293B;margin-bottom:4px;">${pt.dateLabel}</div>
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

  // ==========================================================================
  // 3. Chart Two — Sales by Category (Horizontal Bar Chart)
  // ==========================================================================
  private readonly baseCategoryMetrics: Record<
    string,
    { revenue: number; unitsSold: number }
  > = {
    'cat-1': { revenue: 3120.4, unitsSold: 45 }, // PlayStation Games
    'cat-4': { revenue: 2145.6, unitsSold: 31 }, // Controllers
    'cat-3': { revenue: 1819.7, unitsSold: 26 }, // Nintendo Games
    'cat-5': { revenue: 1299.85, unitsSold: 13 }, // Headsets
    'cat-2': { revenue: 979.85, unitsSold: 15 }, // Xbox Games
    'cat-6': { revenue: 449.82, unitsSold: 18 }, // Accessories
  };

  readonly categorySalesMetrics = computed<CategorySalesMetric[]>(() => {
    const categories = this.categoryService.categories();
    const products = this.productService.products();
    const productCategoryMap = new Map<string, string>();
    for (const p of products) {
      productCategoryMap.set(p.id, p.categoryId);
    }

    // Include any new POS sales added during this session (beyond initial 4 mock sales)
    const extraSales = this.salesService
      .sales()
      .slice(0, Math.max(0, this.salesService.sales().length - 4));

    const extraByCat = new Map<string, { revenue: number; units: number }>();
    for (const sale of extraSales) {
      if (sale.status !== 'Completed') continue;
      for (const item of sale.items) {
        const catId = productCategoryMap.get(item.productId);
        if (catId) {
          const cur = extraByCat.get(catId) ?? { revenue: 0, units: 0 };
          cur.revenue += item.subtotal;
          cur.units += item.quantity;
          extraByCat.set(catId, cur);
        }
      }
    }

    const rawList = categories.map((cat) => {
      const base = this.baseCategoryMetrics[cat.id] ?? { revenue: 0, unitsSold: 0 };
      const extra = extraByCat.get(cat.id) ?? { revenue: 0, units: 0 };
      const totalRev = Math.round((base.revenue + extra.revenue) * 100) / 100;
      const totalUnits = base.unitsSold + extra.units;
      return {
        categoryId: cat.id,
        categoryName: cat.name,
        revenue: totalRev,
        unitsSold: totalUnits,
        percentage: 0,
      };
    });

    // Sort highest revenue first
    rawList.sort((a, b) => b.revenue - a.revenue);

    const grandTotal = rawList.reduce((sum, item) => sum + item.revenue, 0);
    return rawList.map((item) => ({
      ...item,
      percentage:
        grandTotal > 0 ? Math.round((item.revenue / grandTotal) * 1000) / 10 : 0,
    }));
  });

  readonly salesByCategoryOptions = computed<EChartsCoreOption>(() => {
    // ECharts horizontal bar renders index 0 at the bottom of the Y-axis,
    // so we reverse a copy for the chart axis so highest revenue appears at the top.
    const sortedAscForYAxis = [...this.categorySalesMetrics()].reverse();
    const yLabels = sortedAscForYAxis.map((c) => c.categoryName);
    const xValues = sortedAscForYAxis.map((c) => c.revenue);

    return {
      color: ['#3974B9'],
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
        backgroundColor: '#FFFFFF',
        borderColor: '#E2E8F0',
        borderWidth: 1,
        textStyle: {
          color: '#1E293B',
          fontSize: 12,
        },
        formatter: (params: unknown) => {
          const list = Array.isArray(params) ? params : [params];
          const first = list[0] as { dataIndex?: number } | undefined;
          const idx = first?.dataIndex ?? 0;
          const item = sortedAscForYAxis[idx];
          if (!item) return '';
          const formattedRev = item.revenue.toLocaleString('en-US', {
            style: 'currency',
            currency: 'USD',
          });
          return `
            <div style="font-weight:600;color:#1E293B;margin-bottom:4px;">${item.categoryName}</div>
            <div style="color:#64748B;">Revenue: <strong style="color:#1E293B;">${formattedRev}</strong></div>
            <div style="color:#64748B;">Share: <strong style="color:#3974B9;">${item.percentage}%</strong></div>
            <div style="color:#64748B;">Units Sold: <strong style="color:#1E293B;">${item.unitsSold}</strong></div>
          `;
        },
      },
      grid: {
        top: 12,
        right: 28,
        bottom: 24,
        left: 135,
      },
      xAxis: {
        type: 'value',
        splitLine: {
          lineStyle: {
            color: '#E2E8F0',
            type: 'dashed',
          },
        },
        axisLabel: {
          color: '#64748B',
          fontSize: 11,
          formatter: (val: number) =>
            val >= 1000 ? `$${(val / 1000).toFixed(1)}k` : `$${val}`,
        },
      },
      yAxis: {
        type: 'category',
        data: yLabels,
        axisLine: {
          lineStyle: { color: '#E2E8F0' },
        },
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
          barWidth: 18,
          data: xValues,
          itemStyle: {
            color: '#3974B9',
            borderRadius: [0, 4, 4, 0],
          },
        },
      ],
    };
  });

  setPeriod(period: SalesPeriod): void {
    this.selectedPeriod.set(period);
  }
}
