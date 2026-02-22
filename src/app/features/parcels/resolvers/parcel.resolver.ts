import { Injectable, inject } from '@angular/core';
import { ResolveFn, Router } from '@angular/router';
import { ParcelService } from '../services/parcel.service';
import { EMPTY, catchError, mergeMap, of } from 'rxjs'; 
import { Parcel } from '../models/parcel.model';
import { NotificationService } from '../../../core/services/notification.service';

export const parcelResolver: ResolveFn<Parcel> = (route, state) => {
    const router = inject(Router);
    const parcelService = inject(ParcelService);
    const notificationService = inject(NotificationService);
    const id = route.paramMap.get('id')!;

    return parcelService.getParcelById(id).pipe(
        mergeMap(response => {
            const parcel = (response as any).data || response;
            if (parcel) {
                return of(parcel);
            } else {
                notificationService.error('Colis non trouvé');
                router.navigate(['/parcels']);
                return EMPTY;
            }
        }),
        catchError(() => {
            notificationService.error('Erreur lors du chargement du colis');
            router.navigate(['/parcels']);
            return EMPTY;
        })
    );
};
