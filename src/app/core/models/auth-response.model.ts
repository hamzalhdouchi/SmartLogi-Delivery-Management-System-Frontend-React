import { User } from './user.model';

export interface AuthResponse {
    token: string;
    userDetail: User;
    type: string;
    refreshToken?: string;
    user: User;
}

export interface LoginRequest {
    username: string;
    password: string;
}

export interface RegisterRequest {
  nom: string;
  prenom: string;
  email: string;
  adresse: string;
  password: string;
  telephone?: string;
  }
