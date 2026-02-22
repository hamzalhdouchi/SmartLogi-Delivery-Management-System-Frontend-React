import { Injectable } from '@angular/core';
import {
    HttpRequest,
    HttpHandler,
    HttpEvent,
    HttpInterceptor
} from '@angular/common/http';
import { Observable } from 'rxjs';
import { mergeMap, take } from 'rxjs/operators';
import { Store } from '@ngrx/store';
import { selectToken } from '../../store/auth/auth.selectors';

@Injectable()
export class JwtInterceptor implements HttpInterceptor {
    private readonly publicEndpoints = [
        '/auth/login',
        '/auth/register',
        '/auth/forgot-password',
        '/oauth2/',
        '/destinataires/search-keyword',
        '/colis/destinataire/'
    ];

    constructor(private store: Store) { }

    intercept(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
        return this.store.select(selectToken).pipe(
            take(1),
            mergeMap(token => {
                const isPublicEndpoint = this.publicEndpoints.some(endpoint =>
                    request.url.includes(endpoint)
                );

                if (token && !isPublicEndpoint) {
                    request = request.clone({
                        setHeaders: {
                            Authorization: `Bearer ${token}`
                        }
                    });
                }

                return next.handle(request);
            })
        );
    }
}
