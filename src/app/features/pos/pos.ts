import { Component, HostListener, OnInit, computed, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProductService } from '../../core/services/product.service';
import { CategoryService } from '../../core/services/category.service';
import { CartService } from '../../core/services/cart.service';
import { AuthService } from '../auth/services/auth.service';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog/confirm-dialog';
import { LoadingStateComponent } from '../../shared/components/loading-state/loading-state';
import { Product, PRODUCT_FALLBACK_IMAGE } from '../../core/models/product.model';
import { Sale } from '../../core/models/sale.model';
import { extractErrorMessage } from '../../core/utils/error.util';

@Component({
  selector: 'app-pos',
  imports: [CurrencyPipe, FormsModule, ConfirmDialogComponent, LoadingStateComponent],
  templateUrl: './pos.html',
  styleUrl: './pos.scss',
})
export class PosComponent implements OnInit {
  private readonly productService = inject(ProductService);
  private readonly categoryService = inject(CategoryService);
  private readonly authService = inject(AuthService);
  readonly cartService = inject(CartService);

  readonly isLoading = signal(true);
  readonly isSubmitting = signal(false);

  ngOnInit(): void {
    this.categoryService.loadCategories().subscribe({ error: () => {} });
    this.productService.loadProducts().subscribe({
      next: () => this.isLoading.set(false),
      error: () => this.isLoading.set(false),
    });
  }

  readonly fallbackImage = PRODUCT_FALLBACK_IMAGE;
  readonly categories = computed(() =>
    this.categoryService.categories().filter((c) => c.status === 'ACTIVE')
  );

  // Search & Filter state
  readonly searchQuery = signal('');
  readonly selectedCategoryId = signal('');

  // Available catalog products for POS (only active products are listed for sale)
  readonly catalogProducts = computed(() => {
    const query = this.searchQuery().trim().toLowerCase();
    const catId = this.selectedCategoryId();

    return this.productService.products().filter((p) => {
      if (p.status !== 'ACTIVE') {
        return false;
      }

      const matchesSearch =
        !query ||
        p.name.toLowerCase().includes(query) ||
        p.sku.toLowerCase().includes(query);

      const matchesCategory = !catId || p.categoryId === catId;

      return matchesSearch && matchesCategory;
    });
  });

  // Cart Signals
  readonly cartItems = this.cartService.items;
  readonly cartTotal = this.cartService.total;
  readonly cartCount = this.cartService.itemCount;

  // Payment State
  amountReceived = signal<number>(0);
  tenderError = signal<string>('');

  // Change calculation
  readonly changeDue = computed(() => {
    const total = this.cartTotal();
    const received = this.amountReceived();
    if (received < total) return 0;
    return Math.round((received - total) * 100) / 100;
  });

  readonly isPaymentSufficient = computed(() => {
    return this.cartItems().length > 0 && this.amountReceived() >= this.cartTotal();
  });

  // Clear cart confirmation modal state
  readonly showClearCartConfirm = signal(false);

  // Leave page with active cart confirmation modal state
  readonly showLeavePageConfirm = signal(false);
  private pendingDeactivateResolver: ((allow: boolean) => void) | null = null;

  // Completed sale confirmation & receipt modal
  readonly lastCompletedSale = signal<Sale | null>(null);
  readonly isReceiptModalOpen = signal(false);

  /**
   * Browser refresh / tab close guard when register cart contains 1 or more items.
   */
  @HostListener('window:beforeunload', ['$event'])
  handleBeforeUnload(event: BeforeUnloadEvent): void {
    if (this.cartItems().length > 0) {
      event.preventDefault();
      event.returnValue = '';
    }
  }

  /**
   * In-app route navigation guard when register cart contains 1 or more items.
   */
  canDeactivate(): boolean | Promise<boolean> {
    if (this.cartItems().length === 0) {
      return true;
    }

    this.showLeavePageConfirm.set(true);
    return new Promise<boolean>((resolve) => {
      this.pendingDeactivateResolver = resolve;
    });
  }

  confirmLeavePage(): void {
    this.showLeavePageConfirm.set(false);
    this.cartService.clearCart();
    this.amountReceived.set(0);
    this.tenderError.set('');
    if (this.pendingDeactivateResolver) {
      this.pendingDeactivateResolver(true);
      this.pendingDeactivateResolver = null;
    }
  }

  cancelLeavePage(): void {
    this.showLeavePageConfirm.set(false);
    if (this.pendingDeactivateResolver) {
      this.pendingDeactivateResolver(false);
      this.pendingDeactivateResolver = null;
    }
  }

  handleImageError(event: Event): void {
    const img = event.target as HTMLImageElement;
    if (img && img.src !== this.fallbackImage) {
      img.src = this.fallbackImage;
    }
  }

  addToCart(product: Product): void {
    if (product.status !== 'ACTIVE') {
      alert(`"${product.name}" is marked Inactive and cannot be added to a sale.`);
      return;
    }

    const res = this.cartService.addItem(product);
    if (!res.success && res.message) {
      alert(res.message);
    }
  }

  incrementItem(productId: string): void {
    this.cartService.incrementQuantity(productId);
  }

  decrementItem(productId: string): void {
    this.cartService.decrementQuantity(productId);
  }

  removeItem(productId: string): void {
    this.cartService.removeItem(productId);
  }

  confirmClearCart(): void {
    if (this.cartItems().length === 0) return;
    this.showClearCartConfirm.set(true);
  }

  clearCart(): void {
    this.cartService.clearCart();
    this.amountReceived.set(0);
    this.tenderError.set('');
    this.showClearCartConfirm.set(false);
  }

  cancelClearCart(): void {
    this.showClearCartConfirm.set(false);
  }

  setTenderAmount(amount: number): void {
    this.amountReceived.set(amount);
    this.tenderError.set('');
  }

  setExactAmount(): void {
    this.setTenderAmount(this.cartTotal());
  }

  completeSale(): void {
    this.tenderError.set('');

    if (this.cartItems().length === 0) {
      this.tenderError.set('Cart is empty. Please add items to complete a sale.');
      return;
    }

    const total = this.cartTotal();
    const received = this.amountReceived();

    if (!received || received < total) {
      this.tenderError.set(`Amount received must be at least $${total.toFixed(2)}.`);
      return;
    }

    if (this.isSubmitting()) return;
    this.isSubmitting.set(true);

    this.cartService.checkoutApi(received).subscribe({
      next: (sale) => {
        this.isSubmitting.set(false);
        this.lastCompletedSale.set(sale);
        this.isReceiptModalOpen.set(true);
        this.amountReceived.set(0);
      },
      error: (err) => {
        this.isSubmitting.set(false);
        this.tenderError.set(extractErrorMessage(err, 'Sale checkout failed.'));
      },
    });
  }

  closeReceiptModal(): void {
    this.isReceiptModalOpen.set(false);
  }

  printReceipt(): void {
    window.print();
  }
}
