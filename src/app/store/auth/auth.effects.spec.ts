import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Observable, of, throwError } from 'rxjs';
import { AuthEffects } from './auth.effects';
import { AuthService } from '../../core/services/auth.service';
import * as AuthActions from './auth.actions';
import { Router } from '@angular/router';
import { vi } from 'vitest';

describe('AuthEffects', () => {
    let actions$: Observable<any>;
    let effects: AuthEffects;
    let authServiceSpy: any;
    let routerSpy: any;

    beforeEach(() => {
        authServiceSpy = {
            login: vi.fn(),
            logout: vi.fn()
        };
        routerSpy = {
            navigate: vi.fn()
        };

        TestBed.configureTestingModule({
            providers: [
                AuthEffects,
                provideMockActions(() => actions$),
                { provide: AuthService, useValue: authServiceSpy },
                { provide: Router, useValue: routerSpy }
            ]
        });

        effects = TestBed.inject(AuthEffects);
    });

    it('should dispatch loginSuccess on successful login', () => {
        const request = { username: 'test', password: 'password' };
        const response = { token: 'token', userDetail: { id: 1 } as any, type: 'Bearer', user: {} as any };
        authServiceSpy.login.mockReturnValue(of(response));

        actions$ = of(AuthActions.login({ request }));

        return new Promise<void>(done => {
            effects.login$.subscribe(result => {
                expect(result).toEqual(AuthActions.loginSuccess({ user: response.userDetail, token: response.token }));
                done();
            });
        });
    });

    it('should dispatch loginFailure on failed login', () => {
        const error = { status: 401 };
        authServiceSpy.login.mockReturnValue(throwError(() => error));

        const request = { username: 'test', password: 'password' };
        actions$ = of(AuthActions.login({ request }));

        return new Promise<void>(done => {
            effects.login$.subscribe(result => {
                expect(result).toEqual(AuthActions.loginFailure({ error }));
                done();
            });
        });
    });
});
