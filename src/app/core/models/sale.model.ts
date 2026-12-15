export interface SaleItem {
  productId: string;
  productName: string;
  sku: string;
  unitPrice: number;
  quantity: number;
  subtotal: number;
}

export type PaymentMethod = 'Cash';
export type SaleStatus = 'Completed' | 'Refunded' | 'Cancelled';

export interface Sale {
  id: string;
  date: string;
  cashier: string;
  items: SaleItem[];
  itemCount: number;
  subtotal: number;
  total: number;
  paymentMethod: PaymentMethod;
  amountReceived: number;
  change: number;
  status: SaleStatus;
}

export interface CreateSaleItemRequest {
  productId: string;
  quantity: number;
}

export interface CreateSaleRequest {
  items: CreateSaleItemRequest[];
  amountReceived: number;
  paymentMethod: PaymentMethod;
}
