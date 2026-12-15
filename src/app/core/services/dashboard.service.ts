import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';

export type SalesPeriod = '7d' | '30d' | '90d';

export interface DailySalesPoint {
  dateLabel: string;
  revenue: number;
  orders: number;
}

export interface CategorySalesPoint {
  categoryId: string;
  categoryName: string;
  revenue: number;
  unitsSold: number;
  percentage: number;
}

export interface DashboardSummary {
  revenueThisMonth: number;
  revenueMonthChangePercent: number;
  ordersThisMonth: number;
  ordersMonthChangePercent: number;
  activeProductsCount: number;
  totalProductsCount: number;
  totalCategoriesCount: number;
  periodRevenue: number;
  periodOrders: number;
  periodChangePercent: number;
  performanceSeries: DailySalesPoint[];
  categoryBreakdown: CategorySalesPoint[];
}

@Injectable({
  providedIn: 'root',
})
export class DashboardService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/dashboard`;

  private readonly _summary = signal<DashboardSummary | null>(null);
  readonly summary = this._summary.asReadonly();

  loadDashboard(period: SalesPeriod, timezone: string): Observable<DashboardSummary> {
    const params = new HttpParams()
      .set('period', period)
      .set('timezone', timezone);

    return this.http.get<DashboardSummary>(this.apiUrl, { params }).pipe(
      tap((data) => this._summary.set(data))
    );
  }
}
