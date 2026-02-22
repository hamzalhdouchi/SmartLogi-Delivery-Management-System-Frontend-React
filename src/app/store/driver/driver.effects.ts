import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { map, mergeMap, catchError, tap } from 'rxjs/operators';
import { LivreurService } from '../../features/drivers/services/livreur.service';
import * as DriverActions from './driver.actions';
import { NotificationService } from '../../core/services/notification.service';
import { Router } from '@angular/router';

@Injectable()
export class DriverEffects {
    private actions$ = inject(Actions);
    private livreurService = inject(LivreurService);
    private notificationService = inject(NotificationService);
    private router = inject(Router);

    loadDrivers$ = createEffect(() =>
        this.actions$.pipe(
            ofType(DriverActions.loadDrivers),
            mergeMap(({ page, size, zoneId, search }) => {
                // If zoneId is present, we use getByZone (which might not support pagination/search yet in service, verify service capability)
                // Based on component code: this.livreurService.getByZone(zoneId) returns list.
                // getAllPaginated returns page.
                // We might need to handle this distinction.

                if (zoneId) {
                    return this.livreurService.getByZone(zoneId).pipe(
                        map(livreurs => {
                            // Mock pagination for list response
                            const content = search ? livreurs.filter((l: any) => l.nom.includes(search)) : livreurs;
                            return DriverActions.loadDriversSuccess({
                                response: {
                                    content,
                                    totalElements: content.length,
                                    totalPages: 1,
                                    size: content.length,
                                    number: 0
                                }
                            });
                        }),
                        catchError(error => of(DriverActions.loadDriversFailure({ error })))
                    );
                } else {
                    return this.livreurService.getAllPaginated(page, size).pipe(
                        map(response => DriverActions.loadDriversSuccess({ response })),
                        catchError(error => of(DriverActions.loadDriversFailure({ error })))
                    );
                }
            })
        )
    );

    loadDriver$ = createEffect(() =>
        this.actions$.pipe(
            ofType(DriverActions.loadDriver),
            mergeMap(({ id }) =>
                this.livreurService.getById(id).pipe(
                    map(driver => DriverActions.loadDriverSuccess({ driver })),
                    catchError(error => of(DriverActions.loadDriverFailure({ error })))
                )
            )
        )
    );

    createDriver$ = createEffect(() =>
        this.actions$.pipe(
            ofType(DriverActions.createDriver),
            mergeMap(({ driver }) =>
                this.livreurService.create(driver).pipe(
                    map(newDriver => {
                        this.notificationService.success('Livreur créé avec succès');
                        this.router.navigate(['/drivers']); // Or back to list
                        return DriverActions.createDriverSuccess({ driver: newDriver });
                    }),
                    catchError(error => {
                        this.notificationService.error('Erreur lors de la création');
                        return of(DriverActions.createDriverFailure({ error }));
                    })
                )
            )
        )
    );

    updateDriver$ = createEffect(() =>
        this.actions$.pipe(
            ofType(DriverActions.updateDriver),
            mergeMap(({ id, driver }) =>
                this.livreurService.update(id, driver).pipe(
                    map(updatedDriver => {
                        this.notificationService.success('Livreur mis à jour');
                        this.router.navigate(['/drivers']);
                        return DriverActions.updateDriverSuccess({ driver: updatedDriver });
                    }),
                    catchError(error => {
                        this.notificationService.error('Erreur lors de la mise à jour');
                        return of(DriverActions.updateDriverFailure({ error }));
                    })
                )
            )
        )
    );

    deleteDriver$ = createEffect(() =>
        this.actions$.pipe(
            ofType(DriverActions.deleteDriver),
            mergeMap(({ id }) =>
                this.livreurService.delete(id).pipe(
                    map(() => {
                        this.notificationService.success('Livreur supprimé');
                        return DriverActions.deleteDriverSuccess({ id });
                    }),
                    catchError(error => {
                        this.notificationService.error('Erreur lors de la suppression');
                        return of(DriverActions.deleteDriverFailure({ error }));
                    })
                )
            )
        )
    );
}
