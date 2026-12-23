import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap, catchError, throwError } from 'rxjs';

import {
  AuthUser,
  CurrentUser,
  LoginRequest,
  LoginResponse,
} from '../models/login.model';

import { environment } from '../../../../environments/environment.development';

const AUTH_STORAGE_KEY = 'gamestore_access_token';
const USER_STORAGE_KEY = 'gamestore_current_user';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly router = inject(Router);
  private readonly apiUrl = `${environment.apiUrl}/auth`;

  private readonly _currentUser = signal<AuthUser | null>(this.loadCachedUser());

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
          this.storeCachedUser(response.user, rememberMe);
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
          this.syncCachedUser(user);
        })
      );
  }

  /**
   * Update the currently authenticated user's profile (full name).
   */
  updateProfile(fullName: string): Observable<CurrentUser> {
    return this.http
      .patch<CurrentUser>(`${this.apiUrl}/profile`, { fullName: fullName.trim() })
      .pipe(
        tap((user) => {
          this._currentUser.set(user);
          this.syncCachedUser(user);
        })
      );
  }

  /**
   * Change the currently authenticated user's password.
   */
  changePassword(payload: {
    currentPassword: string;
    newPassword: string;
    confirmPassword: string;
  }): Observable<{ status: number; message: string; timestamp?: string }> {
    return this.http.patch<{ status: number; message: string; timestamp?: string }>(
      `${this.apiUrl}/password`,
      payload
    );
  }

  /**
   * Restore the authenticated session without blocking initial render when cached user exists.
   * Revalidates /auth/me in the background and redirects to /login only if the session is invalid.
   */
  initializeSession(): Observable<CurrentUser | null> | void {
    if (!this.getAccessToken()) {
      return;
    }

    if (this._currentUser()) {
      // Cached user exists: render shell/sidebar immediately and revalidate in background
      this.getMe().subscribe({
        error: () => {
          this.clearSession();
          this.router.navigate(['/login']);
        },
      });
      return;
    }

    // Legacy token without cached user: fetch once before routing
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

  private loadCachedUser(): AuthUser | null {
    if (typeof window === 'undefined' || !this.getAccessToken()) {
      return null;
    }

    try {
      const raw =
        localStorage.getItem(USER_STORAGE_KEY) ||
        sessionStorage.getItem(USER_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as AuthUser) : null;
    } catch {
      return null;
    }
  }

  private storeCachedUser(user: AuthUser, rememberMe: boolean): void {
    if (typeof window === 'undefined') return;

    const payload = JSON.stringify({
      id: user.id,
      fullName: user.fullName,
      email: user.email,
      role: user.role,
    });

    if (rememberMe) {
      localStorage.setItem(USER_STORAGE_KEY, payload);
      sessionStorage.removeItem(USER_STORAGE_KEY);
    } else {
      sessionStorage.setItem(USER_STORAGE_KEY, payload);
      localStorage.removeItem(USER_STORAGE_KEY);
    }
  }

  private syncCachedUser(user: AuthUser): void {
    if (typeof window === 'undefined') return;
    const rememberMe = Boolean(localStorage.getItem(AUTH_STORAGE_KEY));
    this.storeCachedUser(user, rememberMe);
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
      localStorage.removeItem(USER_STORAGE_KEY);
      sessionStorage.removeItem(USER_STORAGE_KEY);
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