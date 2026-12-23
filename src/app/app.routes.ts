import { Routes } from '@angular/router';
import { AdminLayout } from './layouts/admin-layout/admin-layout';
import { AuthLayout } from './layouts/auth-layout/auth-layout';
import { authGuard, guestGuard, roleGuard } from './core/guards/auth.guard';
import type { PosComponent } from './features/pos/pos';

export const routes: Routes = [
  {
    path: 'login',
    component: AuthLayout,
    canActivate: [guestGuard],
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./features/auth/pages/login/login').then((m) => m.LoginComponent),
        title: 'GameStore — Staff Sign In',
      },
    ],
  },
  {
    path: '',
    component: AdminLayout,
    canActivate: [authGuard],
    children: [
      {
        path: '',
        pathMatch: 'full',
        redirectTo: 'dashboard',
      },
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./features/dashboard/dashboard').then((m) => m.DashboardComponent),
        canActivate: [roleGuard(['ADMIN'])],
        title: 'GameStore — ADMIN Dashboard',
      },
      {
        path: 'pos',
        loadComponent: () =>
          import('./features/pos/pos').then((m) => m.PosComponent),
        canActivate: [roleGuard(['CASHIER'])],
        canDeactivate: [(component: PosComponent) => component.canDeactivate()],
        title: 'GameStore — Point of Sale (POS)',
      },
      {
        path: 'sales',
        loadComponent: () =>
          import('./features/sales/sales').then((m) => m.SalesComponent),
        canActivate: [roleGuard(['ADMIN', 'CASHIER'])],
        title: 'GameStore — Sales History',
      },
      {
        path: 'products',
        loadComponent: () =>
          import('./features/products/products').then((m) => m.ProductsComponent),
        canActivate: [roleGuard(['ADMIN'])],
        title: 'GameStore — Products Management',
      },
      {
        path: 'categories',
        loadComponent: () =>
          import('./features/categories/categories').then((m) => m.CategoriesComponent),
        canActivate: [roleGuard(['ADMIN'])],
        title: 'GameStore — Categories Management',
      },
      {
        path: 'users',
        loadComponent: () =>
          import('./features/users/users').then((m) => m.UsersComponent),
        canActivate: [roleGuard(['ADMIN'])],
        title: 'GameStore — Users & Access',
      },
      {
        path: 'settings',
        loadComponent: () =>
          import('./features/settings/settings').then((m) => m.SettingsComponent),
        canActivate: [roleGuard(['ADMIN'])],
        title: 'GameStore — Store Settings',
      },
      {
        path: 'profile',
        loadComponent: () =>
          import('./features/profile/profile').then((m) => m.ProfileComponent),
        canActivate: [roleGuard(['ADMIN', 'CASHIER'])],
        title: 'GameStore — My Profile',
      },
    ],
  },
  {
    path: '**',
    redirectTo: '',
  },
];
