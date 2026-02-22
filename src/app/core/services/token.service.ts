import { Injectable } from '@angular/core';
import { jwtDecode } from 'jwt-decode';
import { environment } from '../../../environments/environment';
import { User } from '../models/user.model';

// Interface correspondant au JWT payload de votre backend
interface CustomJwtPayload {
  sub: string;           // username (standard JWT claim)
  userId?: string;       // ID de l'utilisateur
  id?: string;           // Alternative pour l'ID
  nom: string;           // lastName dans votre backend
  prenom: string;        // firstName dans votre backend
  email: string;
  telephone?: string;
  adresse?: string;
  role: string;          // Un seul rôle (string) au lieu de roles (array)
  enabled?: boolean;
  exp?: number;          // Expiration timestamp
  iat?: number;          // Issued at timestamp
}

@Injectable({
  providedIn: 'root'
})
export class TokenService {
  private readonly tokenKey = environment.tokenKey;
  private readonly refreshTokenKey = environment.refreshTokenKey;

  saveToken(token: string): void {
    localStorage.setItem(this.tokenKey, token);
  }

  getToken(): string | null {
    return localStorage.getItem(this.tokenKey);
  }

  removeToken(): void {
    localStorage.removeItem(this.tokenKey);
    localStorage.removeItem(this.refreshTokenKey);
  }

  saveRefreshToken(refreshToken: string): void {
    localStorage.setItem(this.refreshTokenKey, refreshToken);
  }

  getRefreshToken(): string | null {
    return localStorage.getItem(this.refreshTokenKey);
  }

  hasValidToken(): boolean {
    const token = this.getToken();
    if (!token) {
      return false;
    }

    try {
      const decoded = jwtDecode<CustomJwtPayload>(token);
      const now = Date.now() / 1000;
      return decoded.exp ? decoded.exp > now : false;
    } catch {
      return false;
    }
  }

  decodeToken(): User | null {
    const token = this.getToken();
    if (!token) {
      return null;
    }

    try {
      const decoded = jwtDecode<any>(token); // Utilisez 'any' temporairement

      return {
        adresse: '',
        id: 0,
        telephone: '',
        email: decoded.email,
        nom: decoded.prenom,
        prenom: decoded.nom,          // Mappé depuis 'nom'
        role: [decoded.role]         // Convertir le role unique en array
      };
    } catch (error) {
      console.error('JWT decode error:', error);
      return null;
    }
  }

  getRoles(): string[] {
    const user = this.decodeToken();
    return user?.role || [];
  }

  hasRole(role: string): boolean {
    return this.getRoles().includes(role);
  }

  //
  // getUsername(): string | null {
  //   const user = this.decodeToken();
  //   return user?.user || null;
  // }

  getEmail(): string | null {
    const user = this.decodeToken();
    return user?.email || null;
  }

  isTokenExpired(): boolean {
    return !this.hasValidToken();
  }
}
