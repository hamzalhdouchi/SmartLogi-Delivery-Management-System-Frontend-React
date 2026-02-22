import { createAction, props } from '@ngrx/store';
import { LoginRequest } from '../../core/models/auth-response.model';
import { User } from '../../core/models/user.model';

export const login = createAction(
    '[Auth] Login',
    props<{ request: LoginRequest }>()
);

export const loginSuccess = createAction(
    '[Auth] Login Success',
    props<{ user: User; token: string }>()
);

export const loginFailure = createAction(
    '[Auth] Login Failure',
    props<{ error: any }>()
);

export const loginAsRecipient = createAction(
    '[Auth] Login As Recipient',
    props<{ email: string }>()
);

export const loginAsRecipientSuccess = createAction(
    '[Auth] Login As Recipient Success',
    props<{ user: User; token: string }>()
);

export const loginAsRecipientFailure = createAction(
    '[Auth] Login As Recipient Failure',
    props<{ error: any }>()
);

// Register
export const register = createAction(
    '[Auth] Register',
    props<{ request: any }>()
);

export const registerSuccess = createAction(
    '[Auth] Register Success',
    props<{ user: User }>()
);

export const registerFailure = createAction(
    '[Auth] Register Failure',
    props<{ error: any }>()
);

export const logout = createAction('[Auth] Logout');

export const restoreSession = createAction('[Auth] Restore Session');
