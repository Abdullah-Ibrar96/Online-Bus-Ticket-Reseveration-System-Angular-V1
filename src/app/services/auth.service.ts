import { inject, Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../environments/environment';
import { User } from '../models/app.models';
import { ApiUser, mapUser } from './api-map';
import { TokenStore } from './token-store';

interface LoginResponse {
  accessToken?: string;
  user: ApiUser;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  readonly currentUser = signal<User | null>(null);
  private readonly http = inject(HttpClient);
  private readonly tokens = inject(TokenStore);
  private readonly baseUrl = `${environment.apiBaseUrl}/auth`;

  async login(username: string, password: string, role?: 'admin' | 'employee' | 'customer'): Promise<User | null> {
    try {
      const response = await firstValueFrom(this.http.post<LoginResponse>(
        `${this.baseUrl}/login`,
        { username: username.trim(), password, role },
      ));
      if (response.accessToken) this.tokens.set(response.accessToken);
      const user = mapUser(response.user);
      this.currentUser.set(user);
      return user;
    } catch {
      return null;
    }
  }

  async register(displayName: string, username: string, email: string, age: number, password: string): Promise<User | null> {
    try {
      const user = await firstValueFrom(this.http.post<ApiUser>(`${this.baseUrl}/register`, {
        displayName: displayName.trim(),
        username: username.trim(),
        email: email.trim(),
        age,
        password,
      }));
      return mapUser(user);
    } catch {
      return null;
    }
  }

  async logout(): Promise<void> {
    try {
      await firstValueFrom(this.http.post(`${this.baseUrl}/logout`, {}));
    } finally {
      this.tokens.clear();
      this.currentUser.set(null);
    }
  }

  async loadCurrentUser(): Promise<User | null> {
    try {
      if (!this.tokens.accessToken()) {
        const refreshed = await this.refresh();
        if (!refreshed) {
          this.currentUser.set(null);
          return null;
        }
      }
      const user = mapUser(await firstValueFrom(this.http.get<ApiUser>(`${this.baseUrl}/me`)));
      this.currentUser.set(user);
      return user;
    } catch {
      this.tokens.clear();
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

  private async refresh(): Promise<boolean> {
    try {
      const response = await firstValueFrom(this.http.post<{ accessToken: string }>(`${this.baseUrl}/refresh`, {}));
      if (!response.accessToken) return false;
      this.tokens.set(response.accessToken);
      return true;
    } catch {
      return false;
    }
  }
}
