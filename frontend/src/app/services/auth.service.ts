import { Injectable, computed, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';

export interface AuthUser {
  token: string;
  email: string;
  fullName: string;
  role?: string;
}

const KEY = 'atelier_user';

@Injectable({ providedIn: 'root' })
export class AuthService {
  currentUser = signal<AuthUser | null>(this.load());
  isLoggedIn = computed(() => !!this.currentUser()?.token);
  isAdmin = computed(() => this.currentUser()?.role === 'ROLE_ADMIN');

  constructor(private http: HttpClient) {}

  private load(): AuthUser | null {
    if (typeof window === 'undefined') return null;
    try {
      const raw = localStorage.getItem(KEY);
      return raw ? (JSON.parse(raw) as AuthUser) : null;
    } catch {
      return null;
    }
  }

  private store(user: AuthUser): void {
    if (typeof window !== 'undefined') localStorage.setItem(KEY, JSON.stringify(user));
    this.currentUser.set(user);
  }

  login(email: string, password: string): Observable<AuthUser> {
    return this.http
      .post<AuthUser>('/api/auth/login', { email, password })
      .pipe(tap(u => this.store(u)));
  }

  register(email: string, password: string, fullName: string): Observable<AuthUser> {
    return this.http
      .post<AuthUser>('/api/auth/register', { email, password, fullName })
      .pipe(tap(u => this.store(u)));
  }

  logout(): void {
    if (typeof window !== 'undefined') localStorage.removeItem(KEY);
    this.currentUser.set(null);
  }
}