import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';

import { AuthService } from '../../services/auth.service';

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

  onSubmit(): void {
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

    const { email, password, rememberMe } =
      this.loginForm.getRawValue();

    this.authService.login({
      email,
      password,
      rememberMe,
    }).subscribe({
      next: () => {
        const returnUrl =
          this.route.snapshot.queryParamMap.get('returnUrl');

        const destination =
          returnUrl || this.authService.getDefaultRoute();

        this.router.navigateByUrl(destination);
      },

      error: (error) => {
        this.authError.set(
          error.error?.message ||
          'Authentication failed. Please check your credentials.'
        );

        this.isSubmitting.set(false);
      },

      complete: () => {
        this.isSubmitting.set(false);
      },
    });
  }
}