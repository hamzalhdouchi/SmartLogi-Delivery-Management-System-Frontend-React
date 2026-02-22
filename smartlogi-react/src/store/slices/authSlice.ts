import { createSlice, createAsyncThunk, type PayloadAction } from '@reduxjs/toolkit'
import { authService, type LoginRequest, type User } from '../../services/authService'

interface AuthState {
    user: User | null
    token: string | null
    isAuthenticated: boolean
    role: string | string[] | null
    loading: boolean
    error: string | null
}

const initialState: AuthState = {
    user: JSON.parse(localStorage.getItem('user') || 'null'),
    token: localStorage.getItem('token'),
    isAuthenticated: !!localStorage.getItem('token'),
    role: JSON.parse(localStorage.getItem('user') || 'null')?.role || null,
    loading: false,
    error: null,
}

export const loginUser = createAsyncThunk(
    'auth/login',
    async (credentials: LoginRequest, { rejectWithValue }) => {
        try {
            const response = await authService.login(credentials)
            return response
        } catch (err: any) {
            return rejectWithValue(err.response?.data?.message || 'Login failed')
        }
    }
)

export const registerUser = createAsyncThunk(
    'auth/register',
    async (userData: any, { rejectWithValue }) => {
        try {
            const response = await authService.register(userData)
            return response
        } catch (err: any) {
            return rejectWithValue(err.response?.data?.message || 'Registration failed')
        }
    }
)

export const loginRecipient = createAsyncThunk(
    'auth/loginRecipient',
    async (email: string, { rejectWithValue }) => {
        try {
            const user = await authService.loginAsRecipient(email)
            return user
        } catch (err: any) {
            return rejectWithValue(err.response?.data?.message || 'Login failed')
        }
    }
)

const authSlice = createSlice({
    name: 'auth',
    initialState,
    reducers: {
        setCredentials: (state, action: PayloadAction<{ user: User; token: string; role: string }>) => {
            state.user = action.payload.user
            state.token = action.payload.token
            state.role = action.payload.role
            state.isAuthenticated = true
            localStorage.setItem('token', action.payload.token)
            localStorage.setItem('user', JSON.stringify(action.payload.user))
        },
        logout: (state) => {
            state.user = null
            state.token = null
            state.role = null
            state.isAuthenticated = false
            state.error = null
            localStorage.removeItem('token')
            localStorage.removeItem('user')
        },
        clearError: (state) => {
            state.error = null
        }
    },
    extraReducers: (builder) => {
        builder
            // Login
            .addCase(loginUser.pending, (state) => {
                state.loading = true
                state.error = null
            })
            .addCase(loginUser.fulfilled, (state, action) => {
                state.loading = false
                state.isAuthenticated = true
                state.user = action.payload.userDetail
                state.token = action.payload.token
                state.role = action.payload.userDetail.role
                localStorage.setItem('token', action.payload.token)
                localStorage.setItem('user', JSON.stringify(action.payload.userDetail))
            })
            .addCase(loginUser.rejected, (state, action) => {
                state.loading = false
                state.error = action.payload as string
            })
            // Register
            .addCase(registerUser.pending, (state) => {
                state.loading = true
                state.error = null
            })
            .addCase(registerUser.fulfilled, (state, action) => {
                state.loading = false
                state.isAuthenticated = true
                state.user = action.payload.userDetail
                state.token = action.payload.token
                state.role = action.payload.userDetail.role
                localStorage.setItem('token', action.payload.token)
                localStorage.setItem('user', JSON.stringify(action.payload.userDetail))
            })
            .addCase(registerUser.rejected, (state, action) => {
                state.loading = false
                state.error = action.payload as string
            })
            // Recipient Login
            .addCase(loginRecipient.pending, (state) => {
                state.loading = true
                state.error = null
            })
            .addCase(loginRecipient.fulfilled, (state, action) => {
                state.loading = false
                state.isAuthenticated = true // Treated as authenticated
                state.user = action.payload
                state.role = action.payload.role
                localStorage.setItem('user', JSON.stringify(action.payload))
            })
            .addCase(loginRecipient.rejected, (state, action) => {
                state.loading = false
                state.error = action.payload as string
            })
    },
})

export const { setCredentials, logout, clearError } = authSlice.actions
export default authSlice.reducer
