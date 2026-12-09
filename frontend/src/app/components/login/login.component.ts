import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <div class="login-container">
      <h2>{{ isRegisterMode() ? 'Create Account' : 'Sign In' }}</h2>

      <form [formGroup]="authForm" (ngSubmit)="onSubmit()">
        @if (isRegisterMode()) {
          <div class="form-group">
            <label for="fullName">Full Name:</label>
            <input type="text" id="fullName" formControlName="fullName" placeholder="Jane Doe">
          </div>
        }

        <div class="form-group">
          <label for="email">Email:</label>
          <input type="email" id="email" formControlName="email" required>
        </div>

        <div class="form-group">
          <label for="password">Password:</label>
          <input type="password" id="password" formControlName="password" required>
        </div>

        <button type="submit" [disabled]="authForm.invalid || isProcessing">
          {{ isProcessing ? 'Processing...' : (isRegisterMode() ? 'Register' : 'Login') }}
        </button>
      </form>

      <div class="auth-links">
        <p>
          {{ isRegisterMode() ? 'Already have an account?' : "Don't have an account?" }}
          <button type="button" class="link-btn" (click)="toggleMode()">
            {{ isRegisterMode() ? 'Sign In' : 'Register' }}
          </button>
        </p>
      </div>

      @if (errorMessage) {
        <p class="error">{{ errorMessage }}</p>
      }
    </div>
  `,
  styles: `
    .login-container {
      max-width: 400px;
      margin: 50px auto;
      padding: 20px;
      border: 1px solid #ccc;
      border-radius: 8px;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
      font-family: sans-serif;
    }
    .form-group {
      margin-bottom: 15px;
    }
    label {
      display: block;
      margin-bottom: 5px;
      font-weight: bold;
    }
    input[type="text"],
    input[type="email"],
    input[type="password"] {
      width: 100%;
      padding: 10px;
      border: 1px solid #ddd;
      border-radius: 4px;
      box-sizing: border-box;
    }
    button[type="submit"] {
      background-color: #007bff;
      color: white;
      padding: 10px 15px;
      border: none;
      border-radius: 4px;
      cursor: pointer;
      font-size: 16px;
      width: 100%;
      transition: background-color 0.3s;
    }
    button[type="submit"]:hover:not(:disabled) {
      background-color: #0056b3;
    }
    button[type="submit"]:disabled {
      background-color: #a0cfff;
      cursor: not-allowed;
    }
    .link-btn {
      background: none;
      border: none;
      color: #007bff;
      text-decoration: underline;
      cursor: pointer;
      font-size: inherit;
      padding: 0;
    }
    .error {
      color: red;
      margin-top: 15px;
      text-align: center;
    }
    .auth-links {
      margin-top: 20px;
      text-align: center;
    }
  `
})
export class LoginComponent implements OnInit {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);

  authForm!: FormGroup;
  isRegisterMode = signal(false);
  errorMessage: string | null = null;
  isProcessing = false;

  ngOnInit(): void {
    this.authForm = this.fb.group({
      fullName: [''],
      email: ['', [Validators.required, Validators.email]],
      password: ['', Validators.required]
    });
  }

  toggleMode(): void {
    const nextMode = !this.isRegisterMode();
    this.isRegisterMode.set(nextMode);
    this.errorMessage = null;

    const fullNameControl = this.authForm.get('fullName');
    if (nextMode) {
      fullNameControl?.setValidators([Validators.required]);
    } else {
      fullNameControl?.clearValidators();
    }
    fullNameControl?.updateValueAndValidity();
  }

  onSubmit(): void {
    if (this.authForm.invalid) {
      this.errorMessage = 'Please fill in all fields correctly.';
      return;
    }

    this.isProcessing = true;
    this.errorMessage = null;

    const { email, password, fullName } = this.authForm.value;
    const request$ = this.isRegisterMode()
      ? this.authService.register(email, password, fullName)
      : this.authService.login(email, password);

        request$.subscribe({
      next: () => {
        this.isProcessing = false;
        this.router.navigate([this.authService.isAdmin() ? '/admin' : '/']);
      },
      error: (err) => {
        this.isProcessing = false;
        this.errorMessage = err?.error?.message || 'Authentication failed. Check your credentials.';
      }
    });
  }
}
