import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { ParcelService } from '../../features/parcels/services/parcel.service';
import * as ParcelActions from './parcel.actions';
import { catchError, map, mergeMap, of } from 'rxjs';
import { NotificationService } from '../../core/services/notification.service';
import { Router } from '@angular/router';

@Injectable()
export class ParcelEffects {
    private actions$ = inject(Actions);
    private parcelService = inject(ParcelService);
    private notificationService = inject(NotificationService);
    private router = inject(Router);

    loadParcels$ = createEffect(() =>
        this.actions$.pipe(
            ofType(ParcelActions.loadParcels),
            mergeMap(({ page, size, filters }) =>
                this.parcelService.getAllParcels(page, size, filters).pipe(
                    map(response => ParcelActions.loadParcelsSuccess({ response })),
                    catchError(error => of(ParcelActions.loadParcelsFailure({ error })))
                )
            )
        )
    );

    loadParcel$ = createEffect(() =>
        this.actions$.pipe(
            ofType(ParcelActions.loadParcel),
            mergeMap(({ id }) =>
                this.parcelService.getParcelById(id).pipe(
                    map(parcel => ParcelActions.loadParcelSuccess({ parcel })),
                    catchError(error => of(ParcelActions.loadParcelFailure({ error })))
                )
            )
        )
    );

    createParcel$ = createEffect(() =>
        this.actions$.pipe(
            ofType(ParcelActions.createParcel),
            mergeMap(({ parcel }) =>
                this.parcelService.createParcel(parcel).pipe(
                    map(newParcel => {
                        this.notificationService.success('Colis créé avec succès');
                        this.router.navigate(['/parcels']);
                        return ParcelActions.createParcelSuccess({ parcel: newParcel });
                    }),
                    catchError(error => {
                        this.notificationService.error('Erreur lors de la création du colis');
                        return of(ParcelActions.createParcelFailure({ error }));
                    })
                )
            )
        )
    );

    updateParcel$ = createEffect(() =>
        this.actions$.pipe(
            ofType(ParcelActions.updateParcel),
            mergeMap(({ id, parcel }) =>
                this.parcelService.updateParcel(id, parcel).pipe(
                    map(updatedParcel => {
                        this.notificationService.success('Colis mis à jour avec succès');
                        this.router.navigate(['/parcels']); // Or back to detail
                        return ParcelActions.updateParcelSuccess({ parcel: updatedParcel });
                    }),
                    catchError(error => {
                        this.notificationService.error('Erreur lors de la mise à jour du colis');
                        return of(ParcelActions.updateParcelFailure({ error }));
                    })
                )
            )
        )
    );

    deleteParcel$ = createEffect(() =>
        this.actions$.pipe(
            ofType(ParcelActions.deleteParcel),
            mergeMap(({ id }) =>
                this.parcelService.deleteParcel(id).pipe(
                    map(() => {
                        this.notificationService.success('Colis supprimé avec succès');
                        return ParcelActions.deleteParcelSuccess({ id });
                    }),
                    catchError(error => {
                        this.notificationService.error('Erreur lors de la suppression du colis');
                        return of(ParcelActions.deleteParcelFailure({ error }));
                    })
                )
            )
        )
    );
}
