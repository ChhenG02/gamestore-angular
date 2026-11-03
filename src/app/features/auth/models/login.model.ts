export type UserRole = 'Admin' | 'Cashier';

export interface LoginRequest {
  email: string;
  password: string;
  rememberMe: boolean;
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  roleLabel: string;
  initials: string;
}

export interface AuthResponse {
  success: boolean;
  user?: AuthUser;
  token?: string;
  error?: string;
}

export interface DemoAccountCredential {
  label: string;
  email: string;
  password: string;
  role: UserRole;
}
