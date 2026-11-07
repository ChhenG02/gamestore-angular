import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { CategoryService } from './category.service';
import { Category } from '../models/category.model';
import { environment } from '../../../environments/environment';

describe('CategoryService', () => {
  let service: CategoryService;
  let httpMock: HttpTestingController;

  const mockCategories: Category[] = [
    {
      id: 'cat-1',
      name: 'PlayStation Games',
      description: 'Physical game discs',
      productsCount: 3,
      status: 'ACTIVE',
      createdAt: '2026-01-01T00:00:00Z',
      updatedAt: '2026-01-01T00:00:00Z',
    },
    {
      id: 'cat-2',
      name: 'Xbox Games',
      description: 'Xbox Series X games',
      productsCount: 1,
      status: 'ACTIVE',
      createdAt: '2026-01-01T00:00:00Z',
      updatedAt: '2026-01-01T00:00:00Z',
    },
  ];

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        CategoryService,
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    service = TestBed.inject(CategoryService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should load categories via GET API and update signal', () => {
    service.loadCategories().subscribe((data) => {
      expect(data.length).toBe(2);
      expect(service.categories().length).toBe(2);
    });

    const req = httpMock.expectOne(`${environment.apiUrl}/categories`);
    expect(req.request.method).toBe('GET');
    req.flush(mockCategories);
  });

  it('should create a new category via POST API', () => {
    const newCat: Category = {
      id: 'cat-3',
      name: 'Retro Consoles',
      description: 'Vintage gaming consoles',
      productsCount: 0,
      status: 'ACTIVE',
      createdAt: '2026-01-01T00:00:00Z',
      updatedAt: '2026-01-01T00:00:00Z',
    };

    service.createCategory({ name: 'Retro Consoles', description: 'Vintage gaming consoles' }).subscribe((cat) => {
      expect(cat.name).toBe('Retro Consoles');
      expect(service.categories().length).toBe(1);
    });

    const req = httpMock.expectOne(`${environment.apiUrl}/categories`);
    expect(req.request.method).toBe('POST');
    req.flush(newCat);
  });

  it('should update an existing category via PUT API', () => {
    const updatedCat: Category = {
      ...mockCategories[0],
      name: 'Updated Category Name',
    };

    service.updateCategory('cat-1', { name: 'Updated Category Name', description: 'Physical game discs' }).subscribe((cat) => {
      expect(cat.name).toBe('Updated Category Name');
    });

    const req = httpMock.expectOne(`${environment.apiUrl}/categories/cat-1`);
    expect(req.request.method).toBe('PUT');
    req.flush(updatedCat);
  });
});
