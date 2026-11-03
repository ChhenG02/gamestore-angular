import { Injectable, computed, signal } from '@angular/core';
import { Sale, SaleItem } from '../models/sale.model';

@Injectable({
  providedIn: 'root',
})
export class SalesService {
  private readonly _sales = signal<Sale[]>([
    {
      id: 'GS-2026-1004',
      date: '2026-11-03 10:15',
      cashier: 'Alex Mercer (Admin)',
      items: [
        {
          productId: 'prod-1',
          productName: 'God of War Ragnarök',
          sku: 'PS5-GOW-01',
          unitPrice: 69.99,
          quantity: 1,
          subtotal: 69.99,
        },
        {
          productId: 'prod-6',
          productName: 'DualSense Wireless Controller',
          sku: 'ACC-DSC-02',
          unitPrice: 74.99,
          quantity: 1,
          subtotal: 74.99,
        },
      ],
      itemCount: 2,
      subtotal: 144.98,
      total: 144.98,
      paymentMethod: 'Cash',
      amountReceived: 150.0,
      change: 5.02,
      status: 'Completed',
    },
    {
      id: 'GS-2026-1003',
      date: '2026-11-02 16:40',
      cashier: 'Jordan Lee (Cashier)',
      items: [
        {
          productId: 'prod-4',
          productName: 'The Legend of Zelda: Tears of the Kingdom',
          sku: 'NSW-TOTK-04',
          unitPrice: 69.99,
          quantity: 2,
          subtotal: 139.98,
        },
      ],
      itemCount: 2,
      subtotal: 139.98,
      total: 139.98,
      paymentMethod: 'Cash',
      amountReceived: 140.0,
      change: 0.02,
      status: 'Completed',
    },
    {
      id: 'GS-2026-1002',
      date: '2026-11-02 14:20',
      cashier: 'Alex Mercer (Admin)',
      items: [
        {
          productId: 'prod-8',
          productName: 'HyperX Cloud III Headset',
          sku: 'ACC-HYP-01',
          unitPrice: 99.99,
          quantity: 1,
          subtotal: 99.99,
        },
        {
          productId: 'prod-7',
          productName: 'Xbox Wireless Controller',
          sku: 'ACC-XBC-01',
          unitPrice: 59.99,
          quantity: 1,
          subtotal: 59.99,
        },
      ],
      itemCount: 2,
      subtotal: 159.98,
      total: 159.98,
      paymentMethod: 'Cash',
      amountReceived: 160.0,
      change: 0.02,
      status: 'Completed',
    },
    {
      id: 'GS-2026-1001',
      date: '2026-11-01 11:05',
      cashier: 'Jordan Lee (Cashier)',
      items: [
        {
          productId: 'prod-2',
          productName: 'Spider-Man 2',
          sku: 'PS5-SPID-02',
          unitPrice: 69.99,
          quantity: 1,
          subtotal: 69.99,
        },
      ],
      itemCount: 1,
      subtotal: 69.99,
      total: 69.99,
      paymentMethod: 'Cash',
      amountReceived: 70.0,
      change: 0.01,
      status: 'Completed',
    },
    {
      id: 'GS-2026-1000',
      date: '2026-10-31 18:10',
      cashier: 'Alex Mercer (Admin)',
      items: [
        {
          productId: 'prod-3',
          productName: 'EA Sports FC 26',
          sku: 'PS5-FC26-03',
          unitPrice: 69.99,
          quantity: 1,
          subtotal: 69.99,
        },
        {
          productId: 'prod-12',
          productName: 'PlayStation Store $50 Gift Card',
          sku: 'GC-PSN-50',
          unitPrice: 50.0,
          quantity: 1,
          subtotal: 50.0,
        },
      ],
      itemCount: 2,
      subtotal: 119.99,
      total: 119.99,
      paymentMethod: 'Cash',
      amountReceived: 120.0,
      change: 0.01,
      status: 'Completed',
    },
    {
      id: 'GS-2026-0999',
      date: '2026-10-30 15:25',
      cashier: 'Jordan Lee (Cashier)',
      items: [
        {
          productId: 'prod-5',
          productName: 'Super Mario Bros. Wonder',
          sku: 'NSW-SMBW-05',
          unitPrice: 59.99,
          quantity: 1,
          subtotal: 59.99,
        },
      ],
      itemCount: 1,
      subtotal: 59.99,
      total: 59.99,
      paymentMethod: 'Cash',
      amountReceived: 60.0,
      change: 0.01,
      status: 'Completed',
    },
    {
      id: 'GS-2026-0998',
      date: '2026-10-29 12:45',
      cashier: 'Alex Mercer (Admin)',
      items: [
        {
          productId: 'prod-6',
          productName: 'DualSense Wireless Controller',
          sku: 'ACC-DSC-02',
          unitPrice: 74.99,
          quantity: 2,
          subtotal: 149.98,
        },
      ],
      itemCount: 2,
      subtotal: 149.98,
      total: 149.98,
      paymentMethod: 'Cash',
      amountReceived: 150.0,
      change: 0.02,
      status: 'Completed',
    },
    {
      id: 'GS-2026-0997',
      date: '2026-10-28 17:30',
      cashier: 'Jordan Lee (Cashier)',
      items: [
        {
          productId: 'prod-10',
          productName: 'God of War Kratos Collector Statue',
          sku: 'COL-KRA-01',
          unitPrice: 129.99,
          quantity: 1,
          subtotal: 129.99,
        },
      ],
      itemCount: 1,
      subtotal: 129.99,
      total: 129.99,
      paymentMethod: 'Cash',
      amountReceived: 150.0,
      change: 20.01,
      status: 'Completed',
    },
  ]);

  readonly sales = this._sales.asReadonly();

  readonly totalRevenue = computed(() =>
    this._sales()
      .filter((s) => s.status === 'Completed')
      .reduce((sum, s) => sum + s.total, 0)
  );

  readonly totalOrders = computed(() => this._sales().length);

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
    const nextIndex = 1005 + this._sales().length - 4;
    const saleId = `GS-2026-${nextIndex}`;
    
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
      items: saleData.items.map((item) => ({ ...item })), // snapshot
      itemCount: totalItems,
      subtotal: roundedSubtotal,
      total: roundedTotal,
      paymentMethod: saleData.paymentMethod ?? 'Cash',
      amountReceived: saleData.amountReceived,
      change: roundedChange,
      status: 'Completed',
    };

    // Prepend so latest sales show first
    this._sales.update((current) => [newSale, ...current]);
    return newSale;
  }
}
