import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ProductService } from './product.service';
import { Product } from '../models/product.model';
import { environment } from '../../../environments/environment';

describe('ProductService', () => {
  let service: ProductService;
  let httpMock: HttpTestingController;

  const mockProducts: Product[] = [
    {
      id: 'prod-1',
      name: 'God of War Ragnarök',
      sku: 'PS5-GOW-01',
      categoryId: 'cat-1',
      categoryName: 'PlayStation Games',
      sellingPrice: 69.99,
      status: 'ACTIVE',
      description: 'Action adventure game',
      imageUrl: null,
      createdAt: '2026-01-01T00:00:00Z',
      updatedAt: '2026-01-01T00:00:00Z',
    },
  ];

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        ProductService,
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    service = TestBed.inject(ProductService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should load products via GET API and update signal', () => {
    service.loadProducts().subscribe((products) => {
      expect(products.length).toBe(1);
      expect(service.products().length).toBe(1);
      expect(service.products()[0].sellingPrice).toBe(69.99);
    });

    const req = httpMock.expectOne(`${environment.apiUrl}/products`);
    expect(req.request.method).toBe('GET');
    req.flush(mockProducts);
  });

  it('should create a product via POST API', () => {
    const newProduct: Product = {
      id: 'prod-2',
      name: 'Spider-Man 2',
      sku: 'PS5-SPID-02',
      categoryId: 'cat-1',
      categoryName: 'PlayStation Games',
      sellingPrice: 69.99,
      status: 'ACTIVE',
      description: null,
      imageUrl: null,
      createdAt: '2026-01-01T00:00:00Z',
      updatedAt: '2026-01-01T00:00:00Z',
    };

    service
      .createProduct({
        categoryId: 'cat-1',
        name: 'Spider-Man 2',
        sku: 'PS5-SPID-02',
        description: null,
        sellingPrice: 69.99,
        imageUrl: null,
      })
      .subscribe((prod) => {
        expect(prod.name).toBe('Spider-Man 2');
        expect(service.products().length).toBe(1);
      });

    const req = httpMock.expectOne(`${environment.apiUrl}/products`);
    expect(req.request.method).toBe('POST');
    req.flush(newProduct);
  });

  it('should update product status via PATCH API', () => {
    const updated: Product = {
      ...mockProducts[0],
      status: 'INACTIVE',
    };

    service.updateProductStatus('prod-1', 'INACTIVE').subscribe((prod) => {
      expect(prod.status).toBe('INACTIVE');
    });

    const req = httpMock.expectOne(`${environment.apiUrl}/products/prod-1/status`);
    expect(req.request.method).toBe('PATCH');
    expect(req.request.body).toEqual({ status: 'INACTIVE' });
    req.flush(updated);
  });
});
