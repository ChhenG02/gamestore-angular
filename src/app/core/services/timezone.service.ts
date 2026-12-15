import { Injectable, signal } from '@angular/core';

export interface TimezoneOption {
  value: string;
  label: string;
}

const STORAGE_KEY = 'gamestore_timezone';

const DEFAULT_TIMEZONES: TimezoneOption[] = [
  { value: 'Asia/Phnom_Penh', label: 'Asia/Phnom_Penh (UTC+07:00)' },
  { value: 'Asia/Bangkok', label: 'Asia/Bangkok (UTC+07:00)' },
  { value: 'Asia/Singapore', label: 'Asia/Singapore (UTC+08:00)' },
  { value: 'Asia/Tokyo', label: 'Asia/Tokyo (UTC+09:00)' },
  { value: 'UTC', label: 'UTC (UTC+00:00)' },
  { value: 'Europe/London', label: 'Europe/London (GMT/BST)' },
  { value: 'Europe/Paris', label: 'Europe/Paris (CET/CEST)' },
  { value: 'America/New_York', label: 'America/New_York (EST/EDT)' },
  { value: 'America/Chicago', label: 'America/Chicago (CST/CDT)' },
  { value: 'America/Denver', label: 'America/Denver (MST/MDT)' },
  { value: 'America/Los_Angeles', label: 'America/Los_Angeles (PST/PDT)' },
  { value: 'Australia/Sydney', label: 'Australia/Sydney (AEST/AEDT)' },
];

@Injectable({
  providedIn: 'root',
})
export class TimezoneService {
  private readonly _timezone = signal<string>(this.loadInitialTimezone());
  readonly timezone = this._timezone.asReadonly();

  readonly options: TimezoneOption[] = this.buildOptions();

  setTimezone(tz: string): void {
    this._timezone.set(tz);
    try {
      localStorage.setItem(STORAGE_KEY, tz);
    } catch {
      // Ignore storage errors in restricted environments
    }
  }

  formatNow(tz: string = this._timezone()): string {
    try {
      return new Intl.DateTimeFormat('en-US', {
        timeZone: tz,
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
      }).format(new Date());
    } catch {
      return new Date().toLocaleString('en-US');
    }
  }

  private loadInitialTimezone(): string {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return saved;
    } catch {
      // Ignore storage errors
    }

    try {
      return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
    } catch {
      return 'UTC';
    }
  }

  private buildOptions(): TimezoneOption[] {
    const initial = this._timezone();
    if (DEFAULT_TIMEZONES.some((opt) => opt.value === initial)) {
      return DEFAULT_TIMEZONES;
    }
    return [{ value: initial, label: `${initial} (Detected)` }, ...DEFAULT_TIMEZONES];
  }
}
