import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import {
  Product,
  ProductRequest,
  ProductStatus,
  UpdateProductStatusRequest,
} from '../models/product.model';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class ProductService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/products`;

  private readonly _products = signal<Product[]>([]);
  readonly products = this._products.asReadonly();

  /**
   * Fetch all products from the Spring Boot API.
   */
  loadProducts(): Observable<Product[]> {
    return this.http.get<Product[]>(this.apiUrl).pipe(
      tap((products) => this._products.set(products))
    );
  }

  getProducts(): Observable<Product[]> {
    return this.loadProducts();
  }

  /**
   * Fetch a single product by UUID.
   */
  getProductById(id: string): Observable<Product> {
    return this.http.get<Product>(`${this.apiUrl}/${id}`);
  }

  /**
   * Find a product in the cached signal state.
   */
  getProductFromCache(id: string): Product | undefined {
    return this._products().find((p) => p.id === id);
  }

  /**
   * Create a new product.
   */
  createProduct(data: ProductRequest): Observable<Product> {
    return this.http.post<Product>(this.apiUrl, data).pipe(
      tap((created) => {
        this._products.update((list) => [created, ...list]);
      })
    );
  }

  /**
   * Update an existing product.
   */
  updateProduct(id: string, data: ProductRequest): Observable<Product> {
    return this.http.put<Product>(`${this.apiUrl}/${id}`, data).pipe(
      tap((updated) => {
        this._products.update((list) =>
          list.map((p) => (p.id === id ? updated : p))
        );
      })
    );
  }

  /**
   * Update product status (ACTIVE / INACTIVE).
   */
  updateProductStatus(
    id: string,
    status: ProductStatus
  ): Observable<Product> {
    const body: UpdateProductStatusRequest = { status };
    return this.http.patch<Product>(`${this.apiUrl}/${id}/status`, body).pipe(
      tap((updated) => {
        this._products.update((list) =>
          list.map((p) => (p.id === id ? { ...p, status: updated?.status ?? status } : p))
        );
      })
    );
  }

  /**
   * Delete a product by UUID.
   */
  deleteProduct(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`).pipe(
      tap(() => {
        this._products.update((list) => list.filter((p) => p.id !== id));
      })
    );
  }

  /**
   * Count products in a category from cached list.
   */
  getProductCountByCategory(categoryId: string): number {
    return this._products().filter((p) => p.categoryId === categoryId).length;
  }
}
