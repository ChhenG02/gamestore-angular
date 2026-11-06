import { Routes } from '@angular/router';
import { AdminLayout } from './layouts/admin-layout/admin-layout';
import { AuthLayout } from './layouts/auth-layout/auth-layout';
import { authGuard, guestGuard, roleGuard } from './core/guards/auth.guard';
import { LoginComponent } from './features/auth/pages/login/login';
import { DashboardComponent } from './features/dashboard/dashboard';
import { PosComponent } from './features/pos/pos';
import { SalesComponent } from './features/sales/sales';
import { ProductsComponent } from './features/products/products';
import { CategoriesComponent } from './features/categories/categories';
import { UsersComponent } from './features/users/users';
import { SettingsComponent } from './features/settings/settings';

export const routes: Routes = [
  {
    path: 'login',
    component: AuthLayout,
    canActivate: [guestGuard],
    children: [
      {
        path: '',
        component: LoginComponent,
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
        component: DashboardComponent,
        canActivate: [roleGuard(['ADMIN'])],
        title: 'GameStore — ADMIN Dashboard',
      },
      {
        path: 'pos',
        component: PosComponent,
        canActivate: [roleGuard(['CASHIER'])],
        canDeactivate: [(component: PosComponent) => component.canDeactivate()],
        title: 'GameStore — Point of Sale (POS)',
      },
      {
        path: 'sales',
        component: SalesComponent,
        canActivate: [roleGuard(['ADMIN', 'CASHIER'])],
        title: 'GameStore — Sales History',
      },
      {
        path: 'products',
        component: ProductsComponent,
        canActivate: [roleGuard(['ADMIN'])],
        title: 'GameStore — Products Management',
      },
      {
        path: 'categories',
        component: CategoriesComponent,
        canActivate: [roleGuard(['ADMIN'])],
        title: 'GameStore — Categories Management',
      },
      {
        path: 'users',
        component: UsersComponent,
        canActivate: [roleGuard(['ADMIN'])],
        title: 'GameStore — Users & Access',
      },
      {
        path: 'settings',
        component: SettingsComponent,
        canActivate: [roleGuard(['ADMIN'])],
        title: 'GameStore — Store Settings',
      },
    ],
  },
  {
    path: '**',
    redirectTo: '',
  },
];
