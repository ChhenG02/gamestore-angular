import { Component, OnInit, signal } from '@angular/core';
import { LoadingStateComponent } from '../../shared/components/loading-state/loading-state';

@Component({
  selector: 'app-users',
  imports: [LoadingStateComponent],
  template: `
    <div class="placeholder-page">
      <div class="page-header">
        <h2 class="page-title">Users & Access Management</h2>
        <p class="page-subtitle">Manage store cashier accounts and administrator permissions.</p>
      </div>

      @if (isLoading()) {
        <app-loading-state message="Loading user accounts and access roles..." minHeight="320px" />
      } @else {
        <div class="card">
          <div class="card-empty">
            <div class="empty-icon">
              <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                <circle cx="9" cy="7" r="4"></circle>
                <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
                <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
              </svg>
            </div>
            <h3>User Management Module</h3>
            <p>Cashier and staff authentication, shifts, and role-based access control will be configured in Phase 2.</p>
            <div class="demo-badge">Active Session: <strong>Alex Mercer (Store Administrator)</strong></div>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .placeholder-page {
      display: flex;
      flex-direction: column;
      gap: 20px;
      width: 100%;
    }
    .page-title {
      font-size: 1.45rem;
      font-weight: 700;
      margin: 0;
      color: var(--color-text-primary);
    }
    .page-subtitle {
      color: var(--color-text-secondary);
      margin: 4px 0 0 0;
      font-size: 0.875rem;
    }
    .card {
      background: var(--color-surface);
      border: 1px solid var(--color-border);
      border-radius: var(--radius-lg);
      padding: 56px 24px;
      text-align: center;
      width: 100%;
      box-shadow: var(--shadow-sm);
    }
    .empty-icon {
      color: var(--color-brand-primary);
      margin-bottom: 16px;
    }
    h3 {
      font-size: 1.15rem;
      font-weight: 700;
      margin: 0 0 8px 0;
      color: var(--color-text-primary);
    }
    p {
      color: var(--color-text-secondary);
      font-size: 0.875rem;
      max-width: 520px;
      margin: 0 auto 18px auto;
    }
    .demo-badge {
      display: inline-block;
      background-color: var(--color-brand-light);
      color: var(--color-brand-primary);
      padding: 6px 14px;
      border-radius: var(--radius-sm);
      font-size: 0.825rem;
      font-weight: 600;
      border: 1px solid var(--color-brand-light-border);
    }
  `],
})
export class UsersComponent implements OnInit {
  readonly isLoading = signal(true);

  ngOnInit(): void {
    setTimeout(() => {
      this.isLoading.set(false);
    }, 1000);
  }
}
