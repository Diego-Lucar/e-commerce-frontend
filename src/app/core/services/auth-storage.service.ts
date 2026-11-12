import { isPlatformBrowser } from '@angular/common';
import { inject, Injectable, PLATFORM_ID } from '@angular/core';
import { AuthSession } from '../models/auth.model';

const STORAGE_KEY = 'ecommerce.auth';

@Injectable({
  providedIn: 'root',
})
export class AuthStorageService {
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  read(): AuthSession | null {
    if (!this.isBrowser) return null;

    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;

    try {
      const session = JSON.parse(raw) as AuthSession;
      if (!session?.token || !session.user || Date.now() >= session.expiresAt) {
        sessionStorage.removeItem(STORAGE_KEY);
        return null;
      }
      return session;
    } catch {
      sessionStorage.removeItem(STORAGE_KEY);
      return null;
    }
  }

  save(session: AuthSession): void {
    if (!this.isBrowser) return;
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(session));
  }

  clear(): void {
    if (!this.isBrowser) return;
    sessionStorage.removeItem(STORAGE_KEY);
  }

  getToken(): string | null {
    return this.read()?.token ?? null;
  }
}
