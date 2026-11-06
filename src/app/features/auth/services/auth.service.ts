import { Injectable, computed, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap, catchError, throwError } from 'rxjs';

import {
  AuthUser,
  CurrentUser,
  LoginRequest,
  LoginResponse,
} from '../models/login.model';

import { environment } from '../../../../environments/environment.development';

const AUTH_STORAGE_KEY = 'gamestore_access_token';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly apiUrl = `${environment.apiUrl}/auth`;

  private readonly _currentUser = signal<AuthUser | null>(null);

  readonly currentUser = this._currentUser.asReadonly();

  readonly isAuthenticated = computed(
    () => this._currentUser() !== null
  );

  readonly isAdmin = computed(
    () => this._currentUser()?.role === 'ADMIN'
  );

  readonly isCashier = computed(
    () => this._currentUser()?.role === 'CASHIER'
  );

  constructor(private http: HttpClient) {}

  /**
   * Authenticate staff credentials.
   */
  login(request: LoginRequest): Observable<LoginResponse> {
    const { rememberMe, ...credentials } = request;

    return this.http
      .post<LoginResponse>(`${this.apiUrl}/login`, {
        email: credentials.email.trim().toLowerCase(),
        password: credentials.password,
      })
      .pipe(
        tap((response) => {
          this.storeToken(response.accessToken, rememberMe);
          this._currentUser.set(response.user);
        })
      );
  }

  /**
   * Retrieve the currently authenticated user.
   */
  getMe(): Observable<CurrentUser> {
    return this.http
      .get<CurrentUser>(`${this.apiUrl}/me`)
      .pipe(
        tap((user) => {
          this._currentUser.set(user);
        })
      );
  }

  /**
   * Restore the authenticated session when the application starts.
   */
  initializeSession(): Observable<CurrentUser | null> {
    if (!this.getAccessToken()) {
      return new Observable((subscriber) => {
        subscriber.next(null);
        subscriber.complete();
      });
    }

    return this.getMe().pipe(
      catchError(() => {
        this.clearSession();
        return new Observable<CurrentUser | null>((subscriber) => {
          subscriber.next(null);
          subscriber.complete();
        });
      })
    );
  }

  /**
   * Retrieve the stored access token.
   */
  getAccessToken(): string | null {
    if (typeof window === 'undefined') return null;

    return (
      localStorage.getItem(AUTH_STORAGE_KEY) ||
      sessionStorage.getItem(AUTH_STORAGE_KEY)
    );
  }

  /**
   * Store access token based on Remember Me selection.
   */
  private storeToken(token: string, rememberMe: boolean): void {
    if (typeof window === 'undefined') return;

    if (rememberMe) {
      localStorage.setItem(AUTH_STORAGE_KEY, token);
      sessionStorage.removeItem(AUTH_STORAGE_KEY);
    } else {
      sessionStorage.setItem(AUTH_STORAGE_KEY, token);
      localStorage.removeItem(AUTH_STORAGE_KEY);
    }
  }

  /**
   * Return the default route based on user role.
   */
  getDefaultRoute(): string {
    return this.isCashier() ? '/pos' : '/dashboard';
  }

  /**
   * Clear local authentication state.
   */
  clearSession(): void {
    this._currentUser.set(null);

    if (typeof window !== 'undefined') {
      localStorage.removeItem(AUTH_STORAGE_KEY);
      sessionStorage.removeItem(AUTH_STORAGE_KEY);
    }
  }

  /**
   * Logout from the application.
   */
  logout(): Observable<void> {
    return this.http
      .post<void>(`${this.apiUrl}/logout`, {})
      .pipe(
        tap(() => this.clearSession()),
        catchError((error) => {
          // Clear local session even if the server request fails.
          this.clearSession();
          return throwError(() => error);
        })
      );
  }
}