import { inject, Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../environments/environment';
import { User } from '../models/app.models';

@Injectable({ providedIn: 'root' })
export class AuthService {
  readonly currentUser = signal<User | null>(null);
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}/auth`;

  async login(username: string, password: string): Promise<User | null> {
    try {
      const response = await firstValueFrom(this.http.post<{ user: User }>(
        `${this.baseUrl}/login`,
        { username: username.trim(), password },
      ));
      this.currentUser.set(response.user);
      return response.user;
    } catch {
      return null;
    }
  }

  async logout(): Promise<void> {
    try {
      await firstValueFrom(this.http.post(`${this.baseUrl}/logout`, {}));
    } finally {
      this.currentUser.set(null);
    }
  }

  async loadCurrentUser(): Promise<User | null> {
    try {
      const user = await firstValueFrom(this.http.get<User>(`${this.baseUrl}/me`));
      this.currentUser.set(user);
      return user;
    } catch {
      this.currentUser.set(null);
      return null;
    }
  }

  async updatePassword(currentPassword: string, newPassword: string): Promise<void> {
    await firstValueFrom(this.http.put(`${this.baseUrl}/change-password`, {
      currentPassword,
      newPassword,
    }));
  }
}
