import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { AuthService } from '../../../services/auth.service';
import { NotificationService } from '../../../services/notification.service';
import { PageHeaderComponent } from '../../../shared/page-header/page-header.component';

@Component({
  selector: 'app-change-password-page',
  imports: [CommonModule, ReactiveFormsModule, PageHeaderComponent],
  templateUrl: './change-password.page.html',
  styleUrl: './change-password.page.scss',
})
export class ChangePasswordPage {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  readonly notifications = inject(NotificationService);

  readonly showCurrent = signal(false);
  readonly showNew = signal(false);
  readonly showConfirm = signal(false);
  readonly errorMessage = signal('');

  readonly form = this.fb.nonNullable.group(
    {
      currentPassword: ['', Validators.required],
      newPassword: ['', [Validators.required, Validators.minLength(8), this.passwordPolicy]],
      confirmPassword: ['', Validators.required],
    },
    { validators: this.confirmationMatches },
  );

  private passwordPolicy(control: AbstractControl): ValidationErrors | null {
    const value = String(control.value ?? '');
    if (!value) return null;
    const valid = /[A-Z]/.test(value) &&
      /[a-z]/.test(value) &&
      /\d/.test(value) &&
      /[^A-Za-z0-9]/.test(value);
    return valid ? null : { passwordPolicy: true };
  }

  private confirmationMatches(control: AbstractControl): ValidationErrors | null {
    const value = control.get('newPassword')?.value;
    const confirmation = control.get('confirmPassword')?.value;
    return value && confirmation && value !== confirmation ? { passwordMismatch: true } : null;
  }

  updatePassword(): void {
    this.errorMessage.set('');
    this.form.markAllAsTouched();
    if (this.form.invalid) {
      this.errorMessage.set('Complete all password fields and meet the password requirements.');
      return;
    }
    const value = this.form.getRawValue();
    if (!this.auth.validatePassword(value.currentPassword)) {
      this.errorMessage.set('The current password is incorrect.');
      return;
    }
    if (value.currentPassword === value.newPassword) {
      this.errorMessage.set('The new password must be different from the current password.');
      return;
    }
    if (!this.auth.updatePassword(value.currentPassword, value.newPassword)) {
      this.errorMessage.set('The password could not be updated.');
      return;
    }
    this.form.reset({ currentPassword: '', newPassword: '', confirmPassword: '' });
    this.notifications.show('Your mock password was updated successfully.');
  }

  cancel(): void {
    this.form.reset({ currentPassword: '', newPassword: '', confirmPassword: '' });
    this.errorMessage.set('');
  }
}
