import { TestBed } from '@angular/core/testing';
import { CartService } from './cart.service';
import { SalesService } from './sales.service';
import { Product } from '../models/product.model';

describe('CartService and Sales Integration', () => {
  let cartService: CartService;
  let salesService: SalesService;

  const mockActiveProduct: Product = {
    id: 'test-p1',
    name: 'Test Game Disc',
    sku: 'TST-001',
    categoryId: 'cat-1',
    categoryName: 'PlayStation Games',
    sellingPrice: 50.0,
    status: 'ACTIVE',
    description: null,
    imageUrl: null,
    createdAt: '2026-01-01T00:00:00Z',
    updatedAt: '2026-01-01T00:00:00Z',
  };

  const mockInactiveProduct: Product = {
    id: 'test-p2',
    name: 'Inactive Game Disc',
    sku: 'TST-002',
    categoryId: 'cat-1',
    categoryName: 'PlayStation Games',
    sellingPrice: 40.0,
    status: 'INACTIVE',
    description: null,
    imageUrl: null,
    createdAt: '2026-01-01T00:00:00Z',
    updatedAt: '2026-01-01T00:00:00Z',
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [CartService, SalesService],
    });
    cartService = TestBed.inject(CartService);
    salesService = TestBed.inject(SalesService);
    cartService.clearCart();
  });

  it('should add active products to the cart', () => {
    const res = cartService.addItem(mockActiveProduct);
    expect(res.success).toBe(true);
    expect(cartService.items().length).toBe(1);
    expect(cartService.total()).toBe(50.0);
  });

  it('should reject inactive products from entering the cart', () => {
    const res = cartService.addItem(mockInactiveProduct);
    expect(res.success).toBe(false);
    expect(cartService.items().length).toBe(0);
  });

  it('should increment existing item quantity instead of duplicating row', () => {
    cartService.addItem(mockActiveProduct);
    cartService.addItem(mockActiveProduct);
    expect(cartService.items().length).toBe(1);
    expect(cartService.items()[0].quantity).toBe(2);
    expect(cartService.total()).toBe(100.0);
  });

  it('should complete checkout and record sale in SalesService', () => {
    const initialSalesCount = salesService.sales().length;
    cartService.addItem(mockActiveProduct);

    const result = cartService.checkout(100.0, 'Alex Mercer (Admin)');
    expect(result.success).toBe(true);
    expect(result.sale).toBeDefined();
    expect(result.sale?.total).toBe(50.0);
    expect(result.sale?.change).toBe(50.0);
    expect(cartService.items().length).toBe(0); // Cart cleared
    expect(salesService.sales().length).toBe(initialSalesCount + 1);
  });
});
