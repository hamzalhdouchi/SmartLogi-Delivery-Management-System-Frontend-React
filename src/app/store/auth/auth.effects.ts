import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { AuthService } from '../../core/services/auth.service';
import * as AuthActions from './auth.actions';
import { catchError, map, mergeMap, tap, of } from 'rxjs';
import { Router } from '@angular/router';

@Injectable()
export class AuthEffects {
    private actions$ = inject(Actions);
    private authService = inject(AuthService);
    private router = inject(Router);

    login$ = createEffect(() =>
        this.actions$.pipe(
            ofType(AuthActions.login),
            mergeMap(({ request }) =>
                this.authService.login(request).pipe(
                    map((response) =>
                        AuthActions.loginSuccess({
                            user: response.userDetail,
                            token: response.token
                        })
                    ),
                    catchError((error) => of(AuthActions.loginFailure({ error })))
                )
            )
        )
    );

    loginAsRecipient$ = createEffect(() =>
        this.actions$.pipe(
            ofType(AuthActions.loginAsRecipient),
            mergeMap(({ email }) =>
                this.authService.loginAsRecipient(email).pipe(
                    map((response) =>
                        AuthActions.loginAsRecipientSuccess({
                            user: response.userDetail,
                            token: response.token
                        })
                    ),
                    catchError((error) => of(AuthActions.loginAsRecipientFailure({ error })))
                )
            )
        )
    );

    loginAsRecipientSuccess$ = createEffect(
        () =>
            this.actions$.pipe(
                ofType(AuthActions.loginAsRecipientSuccess),
                tap(() => {
                    this.router.navigate(['/dashboard/recipient']);
                })
            ),
        { dispatch: false }
    );

    register$ = createEffect(() =>
        this.actions$.pipe(
            ofType(AuthActions.register),
            mergeMap(({ request }) =>
                this.authService.register(request).pipe(
                    map((response) => AuthActions.registerSuccess({ user: response.userDetail })),
                    catchError((error) => of(AuthActions.registerFailure({ error })))
                )
            )
        )
    );

    registerSuccess$ = createEffect(
        () =>
            this.actions$.pipe(
                ofType(AuthActions.registerSuccess),
                tap(() => {
                    
                })
            ),
        { dispatch: false }
    );

    loginSuccess$ = createEffect(
        () =>
            this.actions$.pipe(
                ofType(AuthActions.loginSuccess),
                tap(({ user }) => {
                    console.log('Login Success Effect Triggered', user);
                    const role = user?.role;
                    const isRecipient = Array.isArray(role)
                        ? role.includes('ROLE_DESTINATAIRE')
                        : role === 'ROLE_DESTINATAIRE';

                    if (user && isRecipient) {
                        console.log('Redirecting to recipient dashboard');
                        this.router.navigate(['/dashboard/recipient']).then(nav => console.log('Navigation result:', nav));
                    } else {
                        console.log('Redirecting to dashboard');
                        this.router.navigate(['/dashboard']).then(nav => console.log('Navigation result:', nav));
                    }
                })
            ),
        { dispatch: false }
    );

    logout$ = createEffect(
        () =>
            this.actions$.pipe(
                ofType(AuthActions.logout),
                tap(() => {
                    this.authService.logout();
                    this.router.navigate(['/login']);
                })
            ),
        { dispatch: false }
    );
}
