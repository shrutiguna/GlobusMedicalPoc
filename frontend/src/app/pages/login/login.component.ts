import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="login-wrapper">
      <div class="login-card gm-card">
        <!-- Logo & Header -->
        <div class="login-header">
          <div class="login-brand-icon">
            <span class="brand-glyph">GM</span>
          </div>
          <h1 class="login-title">GLOBUS MEDICAL</h1>
          <p class="login-subtitle">Patient Transaction & Reporting System</p>
        </div>

        <!-- Error Alert -->
        <div *ngIf="errorMessage()" class="alert alert-danger">
          <svg class="alert-icon-svg" viewBox="0 0 20 20" fill="currentColor">
            <path fill-rule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clip-rule="evenodd" />
          </svg>
          <span class="alert-text">{{ errorMessage() }}</span>
        </div>

        <!-- Login Form -->
        <form [formGroup]="loginForm" (ngSubmit)="onSubmit()" class="login-form">
          <div class="form-group">
            <label class="form-label" for="username">
              Username <span class="required-star">*</span>
            </label>
            <input
              type="text"
              id="username"
              formControlName="username"
              class="form-control"
              [class.is-invalid]="isFieldInvalid('username')"
              placeholder="Username"
              autocomplete="username"
            />
            <div *ngIf="isFieldInvalid('username')" class="invalid-feedback">
              Username is required
            </div>
          </div>

          <div class="form-group">
            <label class="form-label" for="password">
              Password <span class="required-star">*</span>
            </label>
            <input
              type="password"
              id="password"
              formControlName="password"
              class="form-control"
              [class.is-invalid]="isFieldInvalid('password')"
              placeholder="Password"
              autocomplete="current-password"
            />
            <div *ngIf="isFieldInvalid('password')" class="invalid-feedback">
              Password is required
            </div>
          </div>

          <button 
            type="submit" 
            class="btn btn-primary btn-block submit-btn" 
            [disabled]="loginForm.invalid || isLoading()"
          >
            <span *ngIf="isLoading()" class="spinner"></span>
            <span>{{ isLoading() ? 'Authenticating...' : 'Sign In Securely' }}</span>
          </button>
        </form>
      </div>
    </div>
  `,
  styles: [`
    .login-wrapper {
      min-height: calc(100vh - 70px);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 2rem 1rem;
      background: radial-gradient(circle at top center, #e6f5f9 0%, #f4f6fa 60%);
    }
    .login-card {
      width: 100%;
      max-width: 440px;
      padding: 2.5rem 2rem;
      border: 1px solid #e2e8f0;
      border-top: 4px solid #007c9f;
      background: #ffffff;
      border-radius: 12px;
      box-shadow: 0 20px 25px -5px rgba(0, 47, 115, 0.08), 0 8px 10px -6px rgba(0, 0, 0, 0.04);
    }
    .login-header {
      text-align: center;
      margin-bottom: 2rem;
    }
    .login-brand-icon {
      width: 52px;
      height: 52px;
      background: linear-gradient(135deg, #002f73 0%, #007c9f 100%);
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      margin: 0 auto 1rem;
      box-shadow: 0 4px 10px rgba(0, 47, 115, 0.3);
    }
    .brand-glyph {
      color: #ffffff;
      font-weight: 900;
      font-size: 1.5rem;
      letter-spacing: -0.05em;
    }
    .login-title {
      font-size: 1.375rem;
      font-weight: 800;
      color: #002f73;
      letter-spacing: 0.06em;
      margin-bottom: 0.25rem;
    }
    .login-subtitle {
      font-size: 0.8125rem;
      color: #475569;
    }
    .login-form {
      margin-bottom: 0;
    }
    .btn-block {
      width: 100%;
    }
    .submit-btn {
      padding: 0.75rem;
      font-size: 0.9375rem;
      margin-top: 1rem;
    }
    .alert {
      padding: 0.75rem 1rem;
      border-radius: 8px;
      margin-bottom: 1.25rem;
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font-size: 0.8125rem;
    }
    .alert-danger {
      background-color: #fdf0f2;
      border: 1px solid #fecdd3;
      color: #ae172b;
    }
    .alert-icon-svg {
      width: 18px;
      height: 18px;
      flex-shrink: 0;
    }
    .spinner {
      width: 16px;
      height: 16px;
      border: 2px solid rgba(255, 255, 255, 0.4);
      border-top-color: #ffffff;
      border-radius: 50%;
      animation: spin 0.6s linear infinite;
    }
    @keyframes spin {
      to { transform: rotate(360deg); }
    }
  `]
})
export class LoginComponent {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private toastService = inject(ToastService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  loginForm: FormGroup = this.fb.group({
    username: ['', [Validators.required]],
    password: ['', [Validators.required]]
  });

  isLoading = signal<boolean>(false);
  errorMessage = signal<string | null>(null);

  isFieldInvalid(field: string): boolean {
    const control = this.loginForm.get(field);
    return !!(control && control.invalid && (control.dirty || control.touched));
  }

  onSubmit() {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.isLoading.set(true);
    this.errorMessage.set(null);

    this.authService.login(this.loginForm.value).subscribe({
      next: (response) => {
        this.isLoading.set(false);
        this.toastService.success(`Welcome back, ${response.fullName}!`, 'Authenticated');
        const returnUrl = this.route.snapshot.queryParams['returnUrl'] || '/reports';
        this.router.navigateByUrl(returnUrl);
      },
      error: (err) => {
        this.isLoading.set(false);
        const msg = err.error?.message || 'Invalid username or password. Please check your credentials.';
        this.errorMessage.set(msg);
        this.toastService.error(msg, 'Authentication Failed');
      }
    });
  }
}
