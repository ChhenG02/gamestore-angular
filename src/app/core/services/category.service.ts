import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import {
  Category,
  CategoryRequest,
  CategoryStatus,
  UpdateCategoryStatusRequest,
} from '../models/category.model';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class CategoryService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/categories`;

  private readonly _categories = signal<Category[]>([]);
  readonly categories = this._categories.asReadonly();

  /**
   * Fetch all categories from the Spring Boot API.
   */
  loadCategories(): Observable<Category[]> {
    return this.http.get<Category[]>(this.apiUrl).pipe(
      tap((categories) => this._categories.set(categories))
    );
  }

  getCategories(): Observable<Category[]> {
    return this.loadCategories();
  }

  /**
   * Fetch a single category by UUID.
   */
  getCategoryById(id: string): Observable<Category> {
    return this.http.get<Category>(`${this.apiUrl}/${id}`);
  }

  /**
   * Find a category in the cached signal state.
   */
  getCategoryFromCache(id: string): Category | undefined {
    return this._categories().find((c) => c.id === id);
  }

  /**
   * Create a new category.
   */
  createCategory(data: CategoryRequest): Observable<Category> {
    return this.http.post<Category>(this.apiUrl, data).pipe(
      tap((created) => {
        this._categories.update((list) => [created, ...list]);
      })
    );
  }

  /**
   * Update an existing category.
   */
  updateCategory(id: string, data: CategoryRequest): Observable<Category> {
    return this.http.put<Category>(`${this.apiUrl}/${id}`, data).pipe(
      tap((updated) => {
        this._categories.update((list) =>
          list.map((c) => (c.id === id ? updated : c))
        );
      })
    );
  }

  /**
   * Update category status (ACTIVE / INACTIVE).
   */
  updateCategoryStatus(
    id: string,
    status: CategoryStatus
  ): Observable<Category> {
    const body: UpdateCategoryStatusRequest = { status };
    return this.http.patch<Category>(`${this.apiUrl}/${id}/status`, body).pipe(
      tap((updated) => {
        this._categories.update((list) =>
          list.map((c) => (c.id === id ? { ...c, status: updated?.status ?? status } : c))
        );
      })
    );
  }

  /**
   * Delete a category by UUID.
   */
  deleteCategory(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`).pipe(
      tap(() => {
        this._categories.update((list) => list.filter((c) => c.id !== id));
      })
    );
  }
}
