import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { BehaviorSubject, Observable, throwError } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { TokenService } from './token.service';
import { AuthResponse, LoginRequest, RegisterRequest } from '../models/auth-response.model';
import { User } from '../models/user.model';

@Injectable({
    providedIn: 'root'
})
export class AuthService {
    private readonly apiUrl = environment.apiUrl;
    private readonly apiUrlOAuth = environment.apiUrlOAuth;
    private currentUserSubject = new BehaviorSubject<User | null>(null);
    currentUser$ = this.currentUserSubject.asObservable();
    constructor(
        private http: HttpClient,
        private tokenService: TokenService,
        private router: Router
    ) {
        const user = this.getStoredUser();
        this.currentUserSubject.next(user);
    }

    login(credentials: LoginRequest): Observable<AuthResponse> {
        return this.http.post<AuthResponse>(`${this.apiUrl}/auth/login`, credentials).pipe(
            tap(response => {
                this.tokenService.saveToken(response.token);
                this.saveUser(response.userDetail);
                this.currentUserSubject.next(response.userDetail);
                if (response.refreshToken) {
                    this.tokenService.saveRefreshToken(response.refreshToken);
                }
            }),
            catchError(this.handleError)
        );
    }

    register(userData: RegisterRequest): Observable<AuthResponse> {
        return this.http.post<AuthResponse>(`${this.apiUrl}/auth/signup`, userData).pipe(
            tap(response => {
                this.tokenService.saveToken(response.token);
                if (response.refreshToken) {
                    this.tokenService.saveRefreshToken(response.refreshToken);
                }
            }),
            catchError(this.handleError)
        );
    }

    logout(): void {
        this.tokenService.removeToken();
        localStorage.removeItem("user");
        this.currentUserSubject.next(null);
        this.router.navigate(['/login']);
    }

    isAuthenticated(): boolean {
        // Check for valid JWT token first (for regular users)
        if (this.tokenService.hasValidToken()) {
            return true;
        }

        // Also allow recipients who logged in without token
        const user = this.getStoredUser();
        if (user?.role) {
            const role = user.role;
            if (Array.isArray(role)) {
                return role.includes('ROLE_DESTINATAIRE');
            }
            return role === 'ROLE_DESTINATAIRE';
        }

        return false;
    }

    hasRole(role: string): boolean {
        // First check stored user (can be string or array)
        const user = this.getStoredUser();
        if (user?.role) {
            if (Array.isArray(user.role)) {
                if (user.role.includes(role)) return true;
            } else if (user.role === role) {
                return true;
            }
        }
        // Fallback to token check
        return this.tokenService.hasRole(role);
    }

    hasAnyRole(roles: string[]): boolean {
        return roles.some(role => this.hasRole(role));
    }

    loginWithGoogle(): void {
        const googleAuthUrl = `${this.apiUrlOAuth}/oauth2/authorization/google?redirect_uri=${encodeURIComponent(environment.oAuth2.redirectUri)}&provider=google`;
        window.location.href = googleAuthUrl;
    }

    loginWithGitHub(): void {
        const githubAuthUrl = `${this.apiUrlOAuth}/oauth2/authorization/auth0?redirect_uri=${encodeURIComponent(environment.oAuth2.redirectUri)}&provider=github`;
        window.location.href = githubAuthUrl;
    }

    exchangeOAuthCode(code: string, provider: string): Observable<AuthResponse> {
        return this.http.post<AuthResponse>(`${this.apiUrl}/oauth2/callback`, { code, provider }).pipe(
            tap(response => {
                this.tokenService.saveToken(response.token);
                if (response.refreshToken) {
                    this.tokenService.saveRefreshToken(response.refreshToken);
                }
            }),
            catchError(this.handleError)
        );
    }

    // Login as recipient (destinataire) with email only
    // Uses the destinataires search endpoint to find user by email
    loginAsRecipient(email: string): Observable<any> {
        return this.http.get<any>(`${this.apiUrl}/destinataires/search-keyword`, {
            params: { keyword: email }
        }).pipe(
            tap(response => {
                // Extract user from API response
                const user = response.data || response;
                if (user) {
                    this.saveUser(user);
                    this.currentUserSubject.next(user);
                }
            }),
            catchError(this.handleError)
        );
    }

    private handleError(error: any): Observable<never> {
        console.error('AuthService Error:', error);
        return throwError(() => error);
    }
    public saveUser(user: User) {
        localStorage.setItem("user", JSON.stringify(user));
    }
    public getStoredUser(): User | null {
        const user = localStorage.getItem("user");
        return user ? JSON.parse(user) : null;
    }
    getCurrentUser(): User | null {
        return this.currentUserSubject.value;
    }
}
