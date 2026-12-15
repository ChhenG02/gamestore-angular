import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { CreateSaleRequest, Sale, SaleItem } from '../models/sale.model';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class SalesService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/sales`;

  private readonly _sales = signal<Sale[]>([]);
  readonly sales = this._sales.asReadonly();

  readonly totalRevenue = computed(() =>
    this._sales()
      .filter((s) => s.status === 'Completed')
      .reduce((sum, s) => sum + s.total, 0)
  );

  readonly totalOrders = computed(() => this._sales().length);

  loadSales(): Observable<Sale[]> {
    return this.http.get<Sale[]>(this.apiUrl).pipe(
      tap((sales) => this._sales.set(sales))
    );
  }

  createSale(payload: CreateSaleRequest): Observable<Sale> {
    return this.http.post<Sale>(this.apiUrl, payload).pipe(
      tap((created) => {
        this._sales.update((current) => [created, ...current]);
      })
    );
  }

  getSales(): Sale[] {
    return this._sales();
  }

  getSaleById(id: string): Sale | undefined {
    return this._sales().find((s) => s.id === id);
  }

  isProductInSales(productId: string): boolean {
    return this._sales().some((s) => s.items.some((item) => item.productId === productId));
  }

  addSale(saleData: {
    cashier: string;
    items: SaleItem[];
    amountReceived: number;
    paymentMethod?: 'Cash';
  }): Sale {
    const nextIndex = 1001 + this._sales().length;
    const saleId = `GS-${new Date().getFullYear()}-${nextIndex}`;

    const now = new Date();
    const pad = (n: number) => n.toString().padStart(2, '0');
    const dateFormatted = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}`;

    const totalSubtotal = saleData.items.reduce((sum, item) => sum + item.subtotal, 0);
    const roundedSubtotal = Math.round(totalSubtotal * 100) / 100;
    const roundedTotal = roundedSubtotal;
    const roundedChange = Math.max(0, Math.round((saleData.amountReceived - roundedTotal) * 100) / 100);
    const totalItems = saleData.items.reduce((sum, item) => sum + item.quantity, 0);

    const newSale: Sale = {
      id: saleId,
      date: dateFormatted,
      cashier: saleData.cashier,
      items: saleData.items.map((item) => ({ ...item })),
      itemCount: totalItems,
      subtotal: roundedSubtotal,
      total: roundedTotal,
      paymentMethod: saleData.paymentMethod ?? 'Cash',
      amountReceived: saleData.amountReceived,
      change: roundedChange,
      status: 'Completed',
    };

    this._sales.update((current) => [newSale, ...current]);
    return newSale;
  }
}
