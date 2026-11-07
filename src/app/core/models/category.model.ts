export type CategoryStatus = 'ACTIVE' | 'INACTIVE';

export interface Category {
  id: string;
  name: string;
  description: string | null;
  productsCount: number;
  status: CategoryStatus;
  createdAt: string;
  updatedAt: string;
}

export interface CategoryRequest {
  name: string;
  description: string | null;
}

export interface UpdateCategoryStatusRequest {
  status: CategoryStatus;
}
