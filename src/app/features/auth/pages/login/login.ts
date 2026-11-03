import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { DemoAccountCredential } from '../../models/login.model';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule],
  templateUrl: './login.html',
  styleUrl: './login.scss',
})
export class LoginComponent {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  readonly demoAccounts = this.authService.demoAccounts;

  readonly showPassword = signal(false);
  readonly isSubmitting = signal(false);
  readonly authError = signal('');
  readonly forgotPasswordNotice = signal(false);

  readonly loginForm = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required]],
    rememberMe: [true],
  });

  get emailControl() {
    return this.loginForm.controls.email;
  }

  get passwordControl() {
    return this.loginForm.controls.password;
  }

  togglePasswordVisibility(): void {
    this.showPassword.update((visible) => !visible);
  }

  onForgotPassword(event: Event): void {
    event.preventDefault();
    this.forgotPasswordNotice.update((shown) => !shown);
  }

  fillDemoCredentials(account: DemoAccountCredential): void {
    this.loginForm.patchValue({
      email: account.email,
      password: account.password,
    });
    this.authError.set('');
    this.forgotPasswordNotice.set(false);
  }

  async onSubmit(): Promise<void> {
    this.authError.set('');
    this.forgotPasswordNotice.set(false);

    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    if (this.isSubmitting()) {
      return;
    }

    this.isSubmitting.set(true);

    try {
      const { email, password, rememberMe } = this.loginForm.getRawValue();
      const response = await this.authService.login({
        email,
        password,
        rememberMe,
      });

      if (!response.success) {
        this.authError.set(
          response.error || 'Authentication failed. Please check your credentials.'
        );
        return;
      }

      const returnUrl =
        this.route.snapshot.queryParamMap.get('returnUrl') ||
        this.authService.getDefaultRoute();
      await this.router.navigateByUrl(returnUrl);
    } finally {
      this.isSubmitting.set(false);
    }
  }
}
