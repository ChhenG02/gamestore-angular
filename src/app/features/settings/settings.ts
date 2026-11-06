import { Component, OnInit, signal } from '@angular/core';
import { LoadingStateComponent } from '../../shared/components/loading-state/loading-state';

@Component({
  selector: 'app-settings',
  imports: [LoadingStateComponent],
  template: `
    <div class="placeholder-page">
      <div class="page-header">
        <h2 class="page-title">Store Settings</h2>
        <p class="page-subtitle">Configure store identity, receipt footers, and POS preferences.</p>
      </div>

      @if (isLoading()) {
        <app-loading-state message="Loading store configuration and preferences..." minHeight="320px" />
      } @else {
        <div class="card">
          <div class="card-empty">
            <div class="empty-icon">
              <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                <circle cx="12" cy="12" r="3"></circle>
                <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
              </svg>
            </div>
            <h3>GameStore Configuration</h3>
            <p>Receipt printing formatting, store currency (USD $), and register hardware options are set to defaults for this mock environment.</p>
            <div class="settings-preview">
              <span class="preview-item">Store Name: <strong>GameStore Retail #01</strong></span>
              <span class="preview-item">Currency: <strong>USD ($)</strong></span>
              <span class="preview-item">Tax Mode: <strong>Included in retail price</strong></span>
            </div>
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
      max-width: 540px;
      margin: 0 auto 20px auto;
    }
    .settings-preview {
      display: flex;
      flex-wrap: wrap;
      gap: 12px;
      justify-content: center;
    }
    .preview-item {
      background: var(--color-brand-light);
      padding: 6px 14px;
      border-radius: var(--radius-sm);
      font-size: 0.825rem;
      color: var(--color-brand-primary);
      border: 1px solid var(--color-brand-light-border);
    }
  `],
})
export class SettingsComponent implements OnInit {
  readonly isLoading = signal(true);

  ngOnInit(): void {
    setTimeout(() => {
      this.isLoading.set(false);
    }, 1000);
  }
}
