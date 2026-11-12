import { computed, inject, Injectable, signal } from '@angular/core';
import { ApiService } from './api.service';
import { AuthStorageService } from './auth-storage.service';
import {
  AuthResponse,
  AuthSession,
  AuthUser,
  LoginPayload,
  RegisterPayload,
  Role,
} from '../models/auth.model';
import { map, Observable, tap } from 'rxjs';

const EXPIRY_SKEW_MS = 10_000;

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly api = inject(ApiService);
  private readonly storage = inject(AuthStorageService);

  private readonly session = signal<AuthSession | null>(this.storage.read());

  readonly currentUser = computed<AuthUser | null>(() => this.session()?.user ?? null);
  readonly role = computed<Role | null>(() => this.session()?.user.role ?? null);

  /** POST /api/auth/login → 200 con token, expiresIn (segundos) y usuario. */
  login(payload: LoginPayload): Observable<AuthSession> {
    return this.api
      .post<AuthResponse>('auth/login', payload)
      .pipe(map((response) => this.persist(response)));
  }

  /** POST /api/auth/register → 201 con token (el backend ya deja la sesion iniciada). */
  register(payload: RegisterPayload): Observable<AuthSession> {
    return this.api
      .post<AuthResponse>('auth/register', payload)
      .pipe(map((response) => this.persist(response)));
  }

  /** GET /api/auth/me: revalida el token contra la BD y refresca los datos del usuario. */
  refreshProfile(): Observable<AuthUser> {
    return this.api.get<AuthUser>('auth/me').pipe(
      tap((user) => {
        const current = this.session();
        if (current) this.setSession({ ...current, user });
      }),
    );
  }

  isAuthenticated(): boolean {
    return this.storage.read() !== null;
  }

  hasRole(role: Role): boolean {
    return this.storage.read()?.user.role === role;
  }

  logout(): void {
    this.storage.clear();
    this.session.set(null);
  }

  private persist(response: AuthResponse): AuthSession {
    const session: AuthSession = {
      token: response.token,
      expiresAt: Date.now() + response.expiresIn * 1000 - EXPIRY_SKEW_MS,
      user: response.user,
    };
    this.setSession(session);
    return session;
  }

  private setSession(session: AuthSession): void {
    this.storage.save(session);
    this.session.set(session);
  }
}

