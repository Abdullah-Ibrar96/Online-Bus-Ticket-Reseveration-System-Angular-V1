import { Injectable, signal } from '@angular/core';

const storageKey = 'bus.accessToken';

@Injectable({ providedIn: 'root' })
export class TokenStore {
  readonly accessToken = signal<string | null>(this.read());

  set(token: string): void {
    sessionStorage.setItem(storageKey, token);
    this.accessToken.set(token);
  }

  clear(): void {
    sessionStorage.removeItem(storageKey);
    this.accessToken.set(null);
  }

  private read(): string | null {
    try {
      return sessionStorage.getItem(storageKey);
    } catch {
      return null;
    }
  }
}

export function readCookie(name: string): string | null {
  const prefix = `${name}=`;
  const match = document.cookie.split('; ').find((row) => row.startsWith(prefix));
  return match ? decodeURIComponent(match.slice(prefix.length)) : null;
}
