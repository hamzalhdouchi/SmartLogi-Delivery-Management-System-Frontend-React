import { Injectable } from '@angular/core';
import {
    HttpRequest,
    HttpHandler,
    HttpEvent,
    HttpInterceptor,
    HttpErrorResponse
} from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { NotificationService } from '../services/notification.service';
import { logout } from '../../store/auth/auth.actions';

@Injectable()
export class ErrorInterceptor implements HttpInterceptor {
    // Endpoints that should not trigger session expired redirect
    private readonly publicEndpoints = [
        '/destinataires/search-keyword',
        '/colis/destinataire/',
        '/auth/login',
        '/auth/register'
    ];

    constructor(
        private router: Router,
        private notificationService: NotificationService,
        private store: Store
    ) { }

    intercept(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
        return next.handle(request).pipe(
            catchError((error: HttpErrorResponse) => {
                let errorMessage = 'Une erreur est survenue';

                // Check if this is a public endpoint
                const isPublicEndpoint = this.publicEndpoints.some(endpoint =>
                    request.url.includes(endpoint)
                );

                switch (error.status) {
                    case 400:
                        errorMessage = error.error?.message || 'Requête invalide';
                        this.notificationService.error(errorMessage);
                        break;

                    case 401:
                        // Don't show session expired for public endpoints
                        // Don't show session expired for public endpoints
                        if (!isPublicEndpoint) {
                            errorMessage = 'Session expirée. Veuillez vous reconnecter.';
                            this.store.dispatch(logout());
                            this.notificationService.warning(errorMessage);
                        }
                        break;

                    case 403:
                        errorMessage = 'Accès refusé. Vous n\'avez pas les permissions nécessaires.';
                        this.notificationService.error(errorMessage);
                        break;

                    case 404:
                        errorMessage = error.error?.message || 'Ressource non trouvée';
                        this.notificationService.error(errorMessage);
                        break;

                    case 409:
                        errorMessage = error.error?.message || 'Conflit de données';
                        this.notificationService.error(errorMessage);
                        break;

                    case 500:
                        errorMessage = 'Erreur serveur. Veuillez réessayer plus tard.';
                        this.notificationService.error(errorMessage);
                        break;

                    case 0:
                        errorMessage = 'Impossible de contacter le serveur. Vérifiez votre connexion.';
                        this.notificationService.error(errorMessage);
                        break;

                    default:
                        this.notificationService.error(errorMessage);
                }

                console.error('HTTP Error:', error);
                return throwError(() => error);
            })
        );
    }
}
