import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { LoadingStateComponent } from '../../shared/components/loading-state/loading-state';
import { TimezoneService } from '../../core/services/timezone.service';

@Component({
  selector: 'app-settings',
  imports: [FormsModule, LoadingStateComponent],
  template: `
    <div class="settings-page">
      <div class="page-header">
        <div>
          <h2 class="page-title">Store Settings</h2>
          <p class="page-subtitle">Configure store identity, timezone, and POS preferences.</p>
        </div>
      </div>

      @if (savedMessage()) {
        <div class="feedback-banner feedback-success">
          <span>{{ savedMessage() }}</span>
        </div>
      }

      @if (isLoading()) {
        <app-loading-state message="Loading store configuration and preferences..." minHeight="320px" />
      } @else {
        <div class="settings-grid">
          <div class="card">
            <div class="card-header">
              <h3 class="card-title">Regional &amp; Timezone</h3>
              <p class="card-desc">Choose the timezone used when querying and displaying store dates and sales timestamps.</p>
            </div>

            <div class="form-group">
              <label for="storeTimezone" class="form-label">Store Timezone</label>
              <select
                id="storeTimezone"
                class="form-control"
                [ngModel]="selectedTimezone()"
                (ngModelChange)="onTimezoneChange($event)"
              >
                @for (opt of timezoneOptions; track opt.value) {
                  <option [value]="opt.value">{{ opt.label }}</option>
                }
              </select>
            </div>

            <div class="timezone-preview">
              <span class="preview-label">Current time in selected timezone:</span>
              <strong class="preview-value">{{ currentTimePreview() }}</strong>
            </div>
          </div>

          <div class="card">
            <div class="card-header">
              <h3 class="card-title">GameStore Configuration</h3>
              <p class="card-desc">Default store identity and register formatting.</p>
            </div>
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
    .settings-page {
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
    .settings-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
      gap: 20px;
      width: 100%;
    }
    .card {
      background: var(--color-surface);
      border: 1px solid var(--color-border);
      border-radius: var(--radius-lg);
      padding: 24px;
      box-shadow: var(--shadow-sm);
      display: flex;
      flex-direction: column;
      gap: 16px;
    }
    .card-header {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    .card-title {
      font-size: 1.05rem;
      font-weight: 700;
      margin: 0;
      color: var(--color-text-primary);
    }
    .card-desc {
      color: var(--color-text-secondary);
      font-size: 0.85rem;
      margin: 0;
    }
    .timezone-preview {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 8px;
      padding: 10px 14px;
      background: var(--color-background);
      border: 1px solid var(--color-border);
      border-radius: var(--radius-md);
      font-size: 0.85rem;
    }
    .preview-label {
      color: var(--color-text-secondary);
    }
    .preview-value {
      color: var(--color-brand-primary);
    }
    .settings-preview {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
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
  private readonly timezoneService = inject(TimezoneService);

  readonly isLoading = signal(true);
  readonly savedMessage = signal('');
  readonly timezoneOptions = this.timezoneService.options;
  readonly selectedTimezone = this.timezoneService.timezone;
  readonly currentTimePreview = computed(() =>
    this.timezoneService.formatNow(this.selectedTimezone())
  );

  ngOnInit(): void {
    this.isLoading.set(false);
  }

  onTimezoneChange(tz: string): void {
    this.timezoneService.setTimezone(tz);
    this.savedMessage.set(`Timezone updated to ${tz}.`);
    setTimeout(() => this.savedMessage.set(''), 3500);
  }
}
