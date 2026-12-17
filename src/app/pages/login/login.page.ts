import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { MOCK_USERS } from '../../data/mock-users';
import { AuthService } from '../../services/auth.service';
import { BrandMarkComponent } from '../../shared/brand-mark/brand-mark.component';

@Component({
  selector: 'app-login-page',
  imports: [ReactiveFormsModule, BrandMarkComponent],
  templateUrl: './login.page.html',
  styleUrl: './login.page.scss',
})
export class LoginPage {
  private readonly formBuilder = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly form = this.formBuilder.nonNullable.group({
    username: ['', Validators.required],
    password: ['', Validators.required],
  });
  protected readonly passwordVisible = signal(false);
  protected readonly isLoading = signal(false);
  protected readonly invalidCredentials = signal(false);
  protected readonly demoAccounts = MOCK_USERS;

  async submit(): Promise<void> {
    this.invalidCredentials.set(false);

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.isLoading.set(true);
    try {
      const { username, password } = this.form.getRawValue();
      const user = await this.auth.login(username, password);

      if (!user) {
        this.invalidCredentials.set(true);
        return;
      }

      const destination = user.role === 'admin' ? '/admin/dashboard' : '/employee/dashboard';
      await this.router.navigateByUrl(destination);
    } finally {
      this.isLoading.set(false);
    }
  }
}
