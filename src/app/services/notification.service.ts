import { Injectable, signal } from '@angular/core';

export interface ToastMessage {
  text: string;
  tone: 'success' | 'danger';
}

@Injectable({ providedIn: 'root' })
export class NotificationService {
  readonly toast = signal<ToastMessage | null>(null);

  show(text: string, tone: ToastMessage['tone'] = 'success'): void {
    this.toast.set({ text, tone });
    setTimeout(() => this.toast.set(null), 3500);
  }
}
