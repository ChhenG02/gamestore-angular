import { Injectable, computed, signal } from '@angular/core';
import {
  AuthResponse,
  AuthUser,
  DemoAccountCredential,
  LoginRequest,
} from '../models/login.model';

interface StaffAccountRecord extends AuthUser {
  passwordHash: string;
}

const AUTH_STORAGE_KEY = 'gamestore_auth_session';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  /**
   * Internal store staff accounts (mock directory prior to Spring Boot integration).
   */
  private readonly staffDirectory: StaffAccountRecord[] = [
    {
      id: 'usr-admin-01',
      name: 'Alex Mercer',
      email: 'admin@gamestore.com',
      role: 'Admin',
      roleLabel: 'Store Admin',
      initials: 'AM',
      passwordHash: 'admin123',
    },
    {
      id: 'usr-cashier-02',
      name: 'Jordan Lee',
      email: 'cashier@gamestore.com',
      role: 'Cashier',
      roleLabel: 'Store Cashier',
      initials: 'JL',
      passwordHash: 'cashier123',
    },
  ];

  /**
   * Exposed demo account metadata for development convenience.
   */
  readonly demoAccounts: DemoAccountCredential[] = this.staffDirectory.map((acc) => ({
    label: `${acc.name} (${acc.roleLabel})`,
    email: acc.email,
    password: acc.passwordHash,
    role: acc.role,
  }));

  private readonly _currentUser = signal<AuthUser | null>(this.loadStoredUser());

  readonly currentUser = this._currentUser.asReadonly();
  readonly isAuthenticated = computed(() => this._currentUser() !== null);
  readonly isAdmin = computed(() => this._currentUser()?.role === 'Admin');
  readonly isCashier = computed(() => this._currentUser()?.role === 'Cashier');

  /**
   * Returns the home route for the active user's role:
   * - Admin -> /dashboard
   * - Cashier -> /pos
   */
  getDefaultRoute(): string {
    return this._currentUser()?.role === 'Cashier' ? '/pos' : '/dashboard';
  }

  /**
   * Authenticates store staff credentials.
   * Structured asynchronously so it can be replaced with HttpClient.post('/api/auth/login', req)
   * when the Spring Boot backend is connected.
   */
  async login(request: LoginRequest): Promise<AuthResponse> {
    const normalizedEmail = request.email.trim().toLowerCase();
    const rawPassword = request.password;

    // Simulate network latency for realistic loading state
    await new Promise((resolve) => setTimeout(resolve, 450));

    const matchedAccount = this.staffDirectory.find(
      (account) =>
        account.email.toLowerCase() === normalizedEmail &&
        account.passwordHash === rawPassword
    );

    if (!matchedAccount) {
      return {
        success: false,
        error: 'Invalid email address or password. Please verify your store credentials.',
      };
    }

    const authenticatedUser: AuthUser = {
      id: matchedAccount.id,
      name: matchedAccount.name,
      email: matchedAccount.email,
      role: matchedAccount.role,
      roleLabel: matchedAccount.roleLabel,
      initials: matchedAccount.initials,
    };

    this._currentUser.set(authenticatedUser);
    this.persistUser(authenticatedUser, request.rememberMe);

    return {
      success: true,
      user: authenticatedUser,
      token: `mock-jwt-token-${matchedAccount.id}`,
    };
  }

  /**
   * Clears the active session and removes stored credentials.
   */
  logout(): void {
    this._currentUser.set(null);
    if (typeof window !== 'undefined') {
      window.localStorage.removeItem(AUTH_STORAGE_KEY);
      window.sessionStorage.removeItem(AUTH_STORAGE_KEY);
    }
  }

  private persistUser(user: AuthUser, rememberMe: boolean): void {
    if (typeof window === 'undefined') return;

    const serialized = JSON.stringify(user);
    if (rememberMe) {
      window.localStorage.setItem(AUTH_STORAGE_KEY, serialized);
      window.sessionStorage.removeItem(AUTH_STORAGE_KEY);
    } else {
      window.sessionStorage.setItem(AUTH_STORAGE_KEY, serialized);
      window.localStorage.removeItem(AUTH_STORAGE_KEY);
    }
  }

  private loadStoredUser(): AuthUser | null {
    if (typeof window === 'undefined') return null;

    const raw =
      window.localStorage.getItem(AUTH_STORAGE_KEY) ||
      window.sessionStorage.getItem(AUTH_STORAGE_KEY);

    if (!raw) return null;

    try {
      return JSON.parse(raw) as AuthUser;
    } catch {
      return null;
    }
  }
}
