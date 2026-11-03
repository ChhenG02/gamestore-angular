import {
  Component,
  ElementRef,
  HostListener,
   ViewChild,
  effect,
  input,
  output,
} from '@angular/core';

let nextDialogId = 1;

@Component({
  selector: 'app-confirm-dialog',
  imports: [],
  templateUrl: './confirm-dialog.html',
  styleUrl: './confirm-dialog.scss',
})
export class ConfirmDialogComponent {
  readonly visible = input<boolean>(false);
  readonly title = input<string>('Confirm Action');
  readonly message = input<string>('');
  readonly confirmText = input<string>('Confirm');
  readonly cancelText = input<string>('Cancel');
  readonly variant = input<'danger' | 'primary'>('danger');
  readonly loading = input<boolean>(false);
  readonly confirmDisabled = input<boolean>(false);

  readonly confirmed = output<void>();
  readonly cancelled = output<void>();

  @ViewChild('dialogCard') dialogCardRef?: ElementRef<HTMLElement>;
  @ViewChild('cancelBtn') cancelBtnRef?: ElementRef<HTMLButtonElement>;

  private readonly instanceId = nextDialogId++;
  readonly titleId = `confirm-dialog-title-${this.instanceId}`;
  readonly messageId = `confirm-dialog-message-${this.instanceId}`;

  private previousFocusedElement: HTMLElement | null = null;

  constructor() {
    effect(() => {
      const isVisible = this.visible();
      if (typeof document === 'undefined') return;

      if (isVisible) {
        this.previousFocusedElement = document.activeElement as HTMLElement | null;
        setTimeout(() => {
          this.cancelBtnRef?.nativeElement?.focus();
        }, 0);
      } else if (this.previousFocusedElement) {
        const toRestore = this.previousFocusedElement;
        this.previousFocusedElement = null;
        setTimeout(() => {
          toRestore?.focus?.();
        }, 0);
      }
    });
  }

  @HostListener('document:keydown', ['$event'])
  handleKeydown(event: KeyboardEvent): void {
    if (!this.visible()) return;

    if (event.key === 'Escape') {
      event.preventDefault();
      this.onCancel();
      return;
    }

    if (event.key === 'Tab') {
      this.trapFocus(event);
    }
  }

  onBackdropClick(): void {
    this.onCancel();
  }

  onCancel(): void {
    if (this.loading()) return;
    this.cancelled.emit();
  }

  onConfirm(): void {
    if (this.loading() || this.confirmDisabled()) return;
    this.confirmed.emit();
  }

  private trapFocus(event: KeyboardEvent): void {
    const container = this.dialogCardRef?.nativeElement;
    if (!container) return;

    const focusable = Array.from(
      container.querySelectorAll<HTMLElement>(
        'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      )
    );

    if (focusable.length === 0) return;

    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    const active = document.activeElement as HTMLElement | null;

    if (event.shiftKey && active === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && active === last) {
      event.preventDefault();
      first.focus();
    }
  }
}
