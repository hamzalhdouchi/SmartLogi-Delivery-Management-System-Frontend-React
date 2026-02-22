import * as AuthActions from './auth.actions';
import { authReducer, initialState } from './auth.reducer';
import { User } from '../../core/models/user.model';

describe('Auth Reducer', () => {
    it('should return initial state', () => {
        const action = { type: 'Unknown' };
        const state = authReducer(initialState, action);

        expect(state).toBe(initialState);
    });

    it('should update state on loginSuccess', () => {
        const user: User = { id: 1, email: 'test@test.com', nom: 'Test', prenom: 'User', role: ['ROLE_CLIENT'] };
        const token = 'fake-token';
        const action = AuthActions.loginSuccess({ user, token });
        const state = authReducer(initialState, action);

        expect(state.user).toEqual(user);
        expect(state.token).toBe(token);
        expect(state.error).toBeNull();
    });

    it('should update state on loginFailure', () => {
        const error = 'Invalid credentials';
        const action = AuthActions.loginFailure({ error });
        const state = authReducer(initialState, action);

        expect(state.user).toBeNull();
        expect(state.token).toBeNull();
        expect(state.error).toBe(error);
    });

    it('should clear state on logout', () => {
        const loggedInState = {
            ...initialState,
            user: { id: 1 } as User,
            token: 'token'
        };
        const action = AuthActions.logout();
        const state = authReducer(loggedInState, action);

        expect(state.user).toBeNull();
        expect(state.token).toBeNull();
    });
});
