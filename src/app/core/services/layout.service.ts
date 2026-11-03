import { Injectable, signal } from '@angular/core';

const SIDEBAR_COLLAPSED_STORAGE_KEY = 'gamestore-sidebar-collapsed';

@Injectable({
  providedIn: 'root',
})
export class LayoutService {
  /**
   * Temporary mobile/tablet navigation drawer visibility (not persisted).
   */
  readonly isSidebarOpen = signal(false);

  /**
   * Persistent desktop sidebar collapsed state (true = compact 72px, false = expanded 240px).
   */
  private readonly _isSidebarCollapsed = signal<boolean>(
    this.loadInitialCollapsedState()
  );

  readonly isSidebarCollapsed = this._isSidebarCollapsed.asReadonly();

  toggleSidebar(): void {
    this.isSidebarOpen.update((open) => !open);
  }

  closeSidebar(): void {
    this.isSidebarOpen.set(false);
  }

  openSidebar(): void {
    this.isSidebarOpen.set(true);
  }

  toggleSidebarCollapse(): void {
    const nextState = !this._isSidebarCollapsed();
    this._isSidebarCollapsed.set(nextState);
    this.persistCollapsedState(nextState);
  }

  setSidebarCollapsed(collapsed: boolean): void {
    this._isSidebarCollapsed.set(collapsed);
    this.persistCollapsedState(collapsed);
  }

  private loadInitialCollapsedState(): boolean {
    if (typeof window === 'undefined' || !window.localStorage) {
      return false;
    }

    try {
      const saved = window.localStorage.getItem(SIDEBAR_COLLAPSED_STORAGE_KEY);
      return saved === 'true';
    } catch {
      return false;
    }
  }

  private persistCollapsedState(collapsed: boolean): void {
    if (typeof window === 'undefined' || !window.localStorage) {
      return;
    }

    try {
      window.localStorage.setItem(
        SIDEBAR_COLLAPSED_STORAGE_KEY,
        String(collapsed)
      );
    } catch {
      // Ignore storage quota or privacy mode errors
    }
  }
}
