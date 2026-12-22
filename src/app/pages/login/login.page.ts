import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { BrandMarkComponent } from '../../shared/brand-mark/brand-mark.component';

@Component({
  selector: 'app-login-page',
  imports: [ReactiveFormsModule, RouterLink, BrandMarkComponent],
  templateUrl: './login.page.html',
  styleUrl: './login.page.scss',
})
export class LoginPage {
  private readonly formBuilder = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  readonly role = signal<'admin' | 'employee' | 'customer'>('customer');

  constructor() {
    this.route.queryParamMap.subscribe(params => {
      const queryRole = params.get('role') as 'admin' | 'employee' | 'customer' | null;
      const dataRole = this.route.snapshot.data['role'] as 'admin' | 'employee' | 'customer' | undefined;
      this.role.set(queryRole ?? dataRole ?? 'customer');
    });
  }

  readonly form = this.formBuilder.nonNullable.group({
    username: ['', Validators.required],
    password: ['', Validators.required],
  });
  protected readonly passwordVisible = signal(false);
  protected readonly isLoading = signal(false);
  protected readonly invalidCredentials = signal(false);

  async submit(): Promise<void> {
    this.invalidCredentials.set(false);

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.isLoading.set(true);
    try {
      const { username, password } = this.form.getRawValue();
      const user = await this.auth.login(username, password, this.role());

      if (!user) {
        this.invalidCredentials.set(true);
        return;
      }

      const destination = user.role === 'admin' ? '/admin/dashboard' : user.role === 'employee' ? '/employee/dashboard' : '/';
      await this.router.navigateByUrl(destination);
    } finally {
      this.isLoading.set(false);
    }
  }
}
