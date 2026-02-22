import { Injectable } from '@angular/core';
import {
    CanActivate,
    ActivatedRouteSnapshot,
    Router,
    UrlTree
} from '@angular/router';
import { Store } from '@ngrx/store';
import { Observable, of } from 'rxjs';
import { map, take } from 'rxjs/operators';
import { selectUser } from '../../store/auth/auth.selectors';
import { NotificationService } from '../services/notification.service';

@Injectable({
    providedIn: 'root'
})
export class RoleGuard implements CanActivate {
    constructor(
        private store: Store,
        private router: Router,
        private notificationService: NotificationService
    ) { }

    canActivate(route: ActivatedRouteSnapshot): Observable<boolean | UrlTree> {
        const requiredRoles = route.data['roles'] as string[];

        if (!requiredRoles || requiredRoles.length === 0) {
            return of(true);
        }

        return this.store.select(selectUser).pipe(
            take(1),
            map(user => {
                if (!user) {
                    return this.router.createUrlTree(['/login']);
                }

                const userRole = user.role;
                let hasRole = false;

                if (Array.isArray(userRole)) {
                    hasRole = userRole.some(r => requiredRoles.includes(r));
                } else if (typeof userRole === 'string') {
                    hasRole = requiredRoles.includes(userRole);
                }

                if (hasRole) {
                    return true;
                }

                this.notificationService.warning('Vous n\'avez pas les permissions pour accéder à cette page.');
                return this.router.createUrlTree(['/dashboard']);
            })
        );
    }
}
