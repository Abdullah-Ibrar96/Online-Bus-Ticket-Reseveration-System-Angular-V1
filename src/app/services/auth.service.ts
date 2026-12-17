import { Injectable, signal } from '@angular/core';
import { MOCK_USERS } from '../data/mock-users';
import { User } from '../models/app.models';

@Injectable({ providedIn: 'root' })
export class AuthService {
  readonly currentUser = signal<User | null>(null);
  private readonly passwords = new Map(
    MOCK_USERS.map((account) => [account.username.toLowerCase(), account.password]),
  );

  async login(username: string, password: string): Promise<User | null> {
    await new Promise<void>((resolve) => setTimeout(resolve, 650));

    const account = MOCK_USERS.find(
      (candidate) =>
        candidate.username.toLowerCase() === username.trim().toLowerCase() &&
        this.passwords.get(candidate.username.toLowerCase()) === password,
    );

    if (!account) {
      return null;
    }

    this.currentUser.set(account.user);
    return account.user;
  }

  logout(): void {
    this.currentUser.set(null);
  }

  validatePassword(password: string): boolean {
    const user = this.currentUser();
    return !!user && this.passwords.get(user.username.toLowerCase()) === password;
  }

  updatePassword(currentPassword: string, newPassword: string): boolean {
    const user = this.currentUser();
    if (!user) return false;
    const username = user.username.toLowerCase();
    if (this.passwords.get(username) !== currentPassword || currentPassword === newPassword) return false;
    this.passwords.set(username, newPassword);
    return true;
  }
}
