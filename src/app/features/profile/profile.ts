import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../auth/services/auth.service';
import { extractErrorMessage } from '../../core/utils/error.util';

export type ProfileTab = 'profile' | 'password';

@Component({
  selector: 'app-profile',
  imports: [FormsModule],
  templateUrl: './profile.html',
  styleUrl: './profile.scss',
})
export class ProfileComponent implements OnInit {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  readonly user = this.authService.currentUser;
  readonly activeTab = signal<ProfileTab>('profile');

  readonly userInitials = computed(() => {
    const name = this.user()?.fullName?.trim() || '';
    if (!name) return 'US';
    const parts = name.split(/\s+/);
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  });

  readonly roleLabel = computed(() =>
    this.user()?.role === 'ADMIN' ? 'Store Admin' : 'Store Cashier'
  );

  // Profile form state
  fullName = '';
  readonly isSavingProfile = signal(false);
  readonly profileFeedback = signal<{ type: 'success' | 'error'; text: string } | null>(null);

  // Password form state
  currentPassword = '';
  newPassword = '';
  confirmPassword = '';
  readonly showCurrentPassword = signal(false);
  readonly showNewPassword = signal(false);
  readonly showConfirmPassword = signal(false);
  readonly isChangingPassword = signal(false);
  readonly passwordFeedback = signal<{ type: 'success' | 'error'; text: string } | null>(null);

  ngOnInit(): void {
    this.fullName = this.user()?.fullName || '';
    this.authService.getMe().subscribe({
      next: (u) => {
        this.fullName = u.fullName;
      },
      error: () => {},
    });
  }

  switchTab(tab: ProfileTab): void {
    this.activeTab.set(tab);
    this.profileFeedback.set(null);
    this.passwordFeedback.set(null);
  }

  saveProfile(): void {
    const trimmed = this.fullName.trim();
    if (!trimmed) {
      this.profileFeedback.set({ type: 'error', text: 'Full name is required.' });
      return;
    }

    if (this.isSavingProfile()) return;
    this.isSavingProfile.set(true);
    this.profileFeedback.set(null);

    this.authService.updateProfile(trimmed).subscribe({
      next: (updated) => {
        this.isSavingProfile.set(false);
        this.fullName = updated.fullName;
        this.profileFeedback.set({ type: 'success', text: 'Profile updated successfully.' });
      },
      error: (err) => {
        this.isSavingProfile.set(false);
        this.profileFeedback.set({
          type: 'error',
          text: extractErrorMessage(err, 'Failed to update profile.'),
        });
      },
    });
  }

  confirmChangePassword(): void {
    if (!this.currentPassword) {
      this.passwordFeedback.set({ type: 'error', text: 'Current password is required.' });
      return;
    }

    if (!this.newPassword || this.newPassword.length < 8) {
      this.passwordFeedback.set({
        type: 'error',
        text: 'New password must be at least 8 characters.',
      });
      return;
    }

    if (this.newPassword !== this.confirmPassword) {
      this.passwordFeedback.set({
        type: 'error',
        text: 'New password and confirm password do not match.',
      });
      return;
    }

    if (this.isChangingPassword()) return;
    this.isChangingPassword.set(true);
    this.passwordFeedback.set(null);

    this.authService
      .changePassword({
        currentPassword: this.currentPassword,
        newPassword: this.newPassword,
        confirmPassword: this.confirmPassword,
      })
      .subscribe({
        next: () => {
          this.isChangingPassword.set(false);
          this.authService.clearSession();
          this.router.navigate(['/login']);
        },
        error: (err) => {
          this.isChangingPassword.set(false);
          this.passwordFeedback.set({
            type: 'error',
            text: extractErrorMessage(err, 'Failed to change password.'),
          });
        },
      });
  }
}
