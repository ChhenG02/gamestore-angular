import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, tap, throwError } from 'rxjs';
import { CartItem } from '../models/cart.model';
import { Product } from '../models/product.model';
import { CreateSaleRequest, Sale, SaleItem } from '../models/sale.model';
import { SalesService } from './sales.service';

@Injectable({
  providedIn: 'root',
})
export class CartService {
  private readonly salesService = inject(SalesService);

  private readonly _items = signal<CartItem[]>([]);
  readonly items = this._items.asReadonly();

  readonly itemCount = computed(() =>
    this._items().reduce((acc, item) => acc + item.quantity, 0)
  );

  readonly subtotal = computed(() => {
    const raw = this._items().reduce((acc, item) => acc + item.subtotal, 0);
    return Math.round(raw * 100) / 100;
  });

  readonly total = computed(() => this.subtotal());

  addItem(product: Product): { success: boolean; message?: string } {
    if (product.status !== 'ACTIVE') {
      return { success: false, message: 'Inactive products cannot be added to a sale.' };
    }

    this._items.update((current) => {
      const existingIndex = current.findIndex((item) => item.product.id === product.id);

      if (existingIndex > -1) {
        return current.map((item, idx) => {
          if (idx === existingIndex) {
            const nextQty = item.quantity + 1;
            return {
              ...item,
              quantity: nextQty,
              subtotal: Math.round(nextQty * item.unitPrice * 100) / 100,
            };
          }
          return item;
        });
      }

      const newItem: CartItem = {
        product,
        quantity: 1,
        unitPrice: product.sellingPrice,
        subtotal: product.sellingPrice,
      };
      return [...current, newItem];
    });

    return { success: true };
  }

  updateQuantity(productId: string, quantity: number): void {
    if (quantity < 1) return;

    this._items.update((current) =>
      current.map((item) => {
        if (item.product.id === productId) {
          return {
            ...item,
            quantity,
            subtotal: Math.round(quantity * item.unitPrice * 100) / 100,
          };
        }
        return item;
      })
    );
  }

  incrementQuantity(productId: string): void {
    const item = this._items().find((i) => i.product.id === productId);
    if (item) {
      this.updateQuantity(productId, item.quantity + 1);
    }
  }

  decrementQuantity(productId: string): void {
    const item = this._items().find((i) => i.product.id === productId);
    if (item) {
      if (item.quantity > 1) {
        this.updateQuantity(productId, item.quantity - 1);
      } else {
        this.removeItem(productId);
      }
    }
  }

  removeItem(productId: string): void {
    this._items.update((current) => current.filter((item) => item.product.id !== productId));
  }

  clearCart(): void {
    this._items.set([]);
  }

  checkoutApi(amountReceived: number): Observable<Sale> {
    const cartItems = this._items();
    if (cartItems.length === 0) {
      return throwError(() => new Error('Shopping cart is empty.'));
    }

    const currentTotal = this.total();
    if (amountReceived < currentTotal) {
      return throwError(
        () =>
          new Error(
            `Amount received ($${amountReceived.toFixed(2)}) is less than total due ($${currentTotal.toFixed(2)}).`
          )
      );
    }

    const payload: CreateSaleRequest = {
      items: cartItems.map((ci) => ({
        productId: ci.product.id,
        quantity: ci.quantity,
      })),
      amountReceived,
      paymentMethod: 'Cash',
    };

    return this.salesService.createSale(payload).pipe(
      tap(() => this.clearCart())
    );
  }

  checkout(amountReceived: number, cashier = 'Alex Mercer (Admin)'): {
    success: boolean;
    message?: string;
    sale?: Sale;
  } {
    const cartItems = this._items();
    if (cartItems.length === 0) {
      return { success: false, message: 'Shopping cart is empty.' };
    }

    const currentTotal = this.total();
    if (amountReceived < currentTotal) {
      return {
        success: false,
        message: `Amount received ($${amountReceived.toFixed(2)}) is less than total due ($${currentTotal.toFixed(2)}).`,
      };
    }

    const saleItems: SaleItem[] = cartItems.map((ci) => ({
      productId: ci.product.id,
      productName: ci.product.name,
      sku: ci.product.sku,
      unitPrice: ci.unitPrice,
      quantity: ci.quantity,
      subtotal: ci.subtotal,
    }));

    const completedSale = this.salesService.addSale({
      cashier,
      items: saleItems,
      amountReceived,
      paymentMethod: 'Cash',
    });

    this.clearCart();

    return {
      success: true,
      sale: completedSale,
    };
  }
}
