import api from './api'

export interface User {
    id?: number
    username: string
    email: string
    role: string | string[]
    [key: string]: any
}

export interface AuthResponse {
    token: string
    refreshToken?: string
    userDetail: User
}

export interface LoginRequest {
    username: string
    password?: string
}

export const authService = {
    login: async (credentials: LoginRequest): Promise<AuthResponse> => {
        const response = await api.post<AuthResponse>('/auth/login', credentials)
        return response.data
    },

    register: async (data: any): Promise<AuthResponse> => {
        const response = await api.post<AuthResponse>('/auth/signup', data)
        return response.data
    },

    // Recipient login (email only) - mimicking Angular logic
    loginAsRecipient: async (email: string): Promise<User> => {
        const response = await api.get<any>('/destinataires/search-keyword', {
            params: { keyword: email },
        })
        // Extract user from API response (Angular logic: response.data || response)
        const user = response.data.data || response.data
        return user
    },

    loginWithGoogle: () => {
        const apiUrlOAuth = 'http://localhost:8080' // Hardcoded for now based on Angular env
        const redirectUri = 'http://localhost:5173/oauth/callback' // Updated for React port
        window.location.href = `${apiUrlOAuth}/oauth2/authorization/google?redirect_uri=${encodeURIComponent(
            redirectUri
        )}&provider=google`
    },

    loginWithGitHub: () => {
        const apiUrlOAuth = 'http://localhost:8080'
        const redirectUri = 'http://localhost:5173/oauth/callback'
        window.location.href = `${apiUrlOAuth}/oauth2/authorization/auth0?redirect_uri=${encodeURIComponent(
            redirectUri
        )}&provider=github`
    },

    exchangeOAuthCode: async (code: string, provider: string): Promise<AuthResponse> => {
        const response = await api.post<AuthResponse>('/oauth2/callback', { code, provider })
        return response.data
    },
}
