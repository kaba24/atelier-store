import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, map, tap } from 'rxjs';

export interface AuthUser {
  token: string;
  email: string;
  fullName: string;
  role?: string;
}

const KEY = 'atelier_user';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);

  currentUser = signal<AuthUser | null>(this.load());
  isLoggedIn = computed(() => !!this.currentUser()?.token);
  isAdmin = computed(() => this.currentUser()?.role === 'ROLE_ADMIN');

  private extractRoleFromToken(token: string): string | undefined {
    try {
      const base64Url = token.split('.')[1];
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const payload = JSON.parse(atob(base64));

      if (typeof payload.role === 'string') return payload.role;
      const list: unknown[] = payload.roles || payload.authorities || [];
      const adminEntry = list.find(
        (r) => r === 'ROLE_ADMIN' || (typeof r === 'object' && r !== null && (r as { authority?: string }).authority === 'ROLE_ADMIN')
      );
      return adminEntry ? 'ROLE_ADMIN' : undefined;
    } catch {
      return undefined;
    }
  }

  private normalizeUser(user: AuthUser): AuthUser {
    const role = user.role || this.extractRoleFromToken(user.token);
    return { ...user, role };
  }

  private load(): AuthUser | null {
    if (typeof window === 'undefined') return null;
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return null;
      return this.normalizeUser(JSON.parse(raw) as AuthUser);
    } catch {
      return null;
    }
  }

  private store(user: AuthUser): void {
    const normalized = this.normalizeUser(user);
    if (typeof window !== 'undefined') localStorage.setItem(KEY, JSON.stringify(normalized));
    this.currentUser.set(normalized);
  }

  login(email: string, password: string): Observable<AuthUser> {
    return this.http.post<AuthUser>('/api/auth/login', { email, password }).pipe(
      map((u) => this.normalizeUser(u)),
      tap((u) => this.store(u))
    );
  }

  register(email: string, password: string, fullName: string): Observable<AuthUser> {
    return this.http.post<AuthUser>('/api/auth/register', { email, password, fullName }).pipe(
      map((u) => this.normalizeUser(u)),
      tap((u) => this.store(u))
    );
  }

  logout(): void {
    if (typeof window !== 'undefined') localStorage.removeItem(KEY);
    this.currentUser.set(null);
    this.router.navigate(['/login']);
  }
}