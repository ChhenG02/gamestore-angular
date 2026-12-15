import { UserRole } from '../../features/auth/models/login.model';

export type UserStatus = 'ACTIVE' | 'INACTIVE';

export interface StaffUser {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateCashierRequest {
  fullName: string;
  email: string;
  password: string;
  role: 'CASHIER';
}

export interface UpdateCashierRequest {
  fullName: string;
  email: string;
  password?: string;
}

export interface UpdateUserStatusRequest {
  status: UserStatus;
}
