import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map, tap } from 'rxjs';
import {
  CreateCashierRequest,
  StaffUser,
  UpdateCashierRequest,
  UpdateUserStatusRequest,
  UserStatus,
} from '../models/user.model';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class UserService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/users`;

  private readonly _cashiers = signal<StaffUser[]>([]);
  readonly cashiers = this._cashiers.asReadonly();

  /**
   * Fetch all users from the Spring Boot API and filter to CASHIER accounts only.
   */
  loadCashiers(): Observable<StaffUser[]> {
    return this.http.get<StaffUser[]>(this.apiUrl).pipe(
      map((users) => users.filter((u) => u.role === 'CASHIER')),
      tap((cashiers) => this._cashiers.set(cashiers))
    );
  }

  /**
   * Create a new cashier account.
   */
  createCashier(data: CreateCashierRequest): Observable<StaffUser> {
    return this.http.post<StaffUser>(this.apiUrl, data).pipe(
      tap((created) => {
        if (created.role === 'CASHIER') {
          this._cashiers.update((list) => [created, ...list]);
        }
      })
    );
  }

  /**
   * Update an existing cashier account.
   */
  updateCashier(id: string, data: UpdateCashierRequest): Observable<StaffUser> {
    return this.http.put<StaffUser>(`${this.apiUrl}/${id}`, data).pipe(
      tap((updated) => {
        this._cashiers.update((list) =>
          list.map((u) => (u.id === id ? updated : u))
        );
      })
    );
  }

  /**
   * Update cashier status (ACTIVE / INACTIVE).
   */
  updateCashierStatus(id: string, status: UserStatus): Observable<StaffUser> {
    const body: UpdateUserStatusRequest = { status };
    return this.http.patch<StaffUser>(`${this.apiUrl}/${id}/status`, body).pipe(
      tap((updated) => {
        this._cashiers.update((list) =>
          list.map((u) => (u.id === id ? { ...u, status: updated?.status ?? status } : u))
        );
      })
    );
  }

  /**
   * Delete a cashier account by UUID.
   */
  deleteCashier(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`).pipe(
      tap(() => {
        this._cashiers.update((list) => list.filter((u) => u.id !== id));
      })
    );
  }
}
