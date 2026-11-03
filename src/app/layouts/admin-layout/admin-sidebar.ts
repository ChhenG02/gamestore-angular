import { Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { LayoutService } from '../../core/services/layout.service';
import { AuthService } from '../../features/auth/services/auth.service';
import { UserRole } from '../../features/auth/models/login.model';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog/confirm-dialog';

interface NavItem {
  label: string;
  route: string;
  icon: string;
  roles: UserRole[];
}

interface NavGroup {
  name: string;
  items: NavItem[];
}

@Component({
  selector: 'app-admin-sidebar',
  imports: [RouterLink, RouterLinkActive, ConfirmDialogComponent],
  templateUrl: './admin-sidebar.html',
  styleUrl: './admin-sidebar.scss',
})
export class AdminSidebar {
  private readonly router = inject(Router);
  readonly layoutService = inject(LayoutService);
  readonly authService = inject(AuthService);

  readonly isUserMenuOpen = signal(false);
  readonly showLogoutConfirm = signal(false);

  private readonly allNavGroups: NavGroup[] = [
    {
      name: 'Main',
      items: [
        { label: 'Dashboard', route: '/dashboard', icon: 'dashboard', roles: ['Admin'] },
        { label: 'POS', route: '/pos', icon: 'pos', roles: ['Cashier'] },
      ],
    },
    {
      name: 'Sales',
      items: [
        { label: 'Sales', route: '/sales', icon: 'sales', roles: ['Admin', 'Cashier'] },
      ],
    },
    {
      name: 'Catalog',
      items: [
        { label: 'Products', route: '/products', icon: 'products', roles: ['Admin'] },
        { label: 'Categories', route: '/categories', icon: 'categories', roles: ['Admin'] },
      ],
    },
    {
      name: 'Management',
      items: [
        { label: 'Users', route: '/users', icon: 'users', roles: ['Admin'] },
        { label: 'Settings', route: '/settings', icon: 'settings', roles: ['Admin'] },
      ],
    },
  ];

  readonly navGroups = computed<NavGroup[]>(() => {
    const activeRole: UserRole = this.authService.currentUser()?.role || 'Admin';

    return this.allNavGroups
      .map((group) => ({
        name: group.name,
        items: group.items.filter((item) => item.roles.includes(activeRole)),
      }))
      .filter((group) => group.items.length > 0);
  });

  onBrandLogoClick(): void {
    if (this.layoutService.isSidebarCollapsed()) {
      this.layoutService.setSidebarCollapsed(false);
    }
  }

  onNavigate(): void {
    this.isUserMenuOpen.set(false);
    this.layoutService.closeSidebar();
  }

  toggleUserMenu(): void {
    this.isUserMenuOpen.update((open) => !open);
  }

  navigateFromMenu(route: string): void {
    this.isUserMenuOpen.set(false);
    this.layoutService.closeSidebar();
    this.router.navigate([route]);
  }

  promptLogout(): void {
    this.isUserMenuOpen.set(false);
    this.showLogoutConfirm.set(true);
  }

  cancelLogout(): void {
    this.showLogoutConfirm.set(false);
  }

  confirmLogout(): void {
    this.showLogoutConfirm.set(false);
    this.layoutService.closeSidebar();
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
