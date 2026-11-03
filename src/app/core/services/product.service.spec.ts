import { TestBed } from '@angular/core/testing';
import { ProductService } from './product.service';
import { CategoryService } from './category.service';

describe('ProductService', () => {
  let service: ProductService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [ProductService, CategoryService],
    });
    service = TestBed.inject(ProductService);
  });

  it('should prevent duplicate SKU upon adding a product', () => {
    const existing = service.products()[0];
    const result = service.addProduct({
      name: 'Duplicate SKU Item',
      sku: existing.sku,
      categoryId: existing.categoryId,
      price: 29.99,
      status: 'active',
    });

    expect(result.success).toBe(false);
    expect(result.message).toContain('already in use');
  });

  it('should validate price is greater than zero', () => {
    const result = service.addProduct({
      name: 'Free Item',
      sku: 'FREE-001',
      categoryId: 'cat-1',
      price: 0,
      status: 'active',
    });

    expect(result.success).toBe(false);
    expect(result.message).toContain('greater than zero');
  });

  it('should toggle product status between active and inactive', () => {
    const product = service.products()[0];
    const initialStatus = product.status;

    service.toggleProductStatus(product.id);
    const updated = service.getProductById(product.id);
    expect(updated?.status).not.toBe(initialStatus);
  });
});
