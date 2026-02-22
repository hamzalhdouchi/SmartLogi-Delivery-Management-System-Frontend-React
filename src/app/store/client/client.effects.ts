import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { map, mergeMap, catchError, tap } from 'rxjs/operators';
import { ClientService } from '../../features/clients/services/client.service';
import * as ClientActions from './client.actions';
import { NotificationService } from '../../core/services/notification.service';
import { Router } from '@angular/router';

@Injectable()
export class ClientEffects {
    private actions$ = inject(Actions);
    private clientService = inject(ClientService);
    private notificationService = inject(NotificationService);
    private router = inject(Router);

    loadClients$ = createEffect(() =>
        this.actions$.pipe(
            ofType(ClientActions.loadClients),
            mergeMap(({ page, size, search }) =>
                this.clientService.getAll(page, size).pipe(
                    map(response => {
                        // Handle potential search filtering if backend doesn't support it directly in getAll
                        // ClientService.getAll usually returns paginated response.
                        // If serach is needed, we might need to filter manually or API supports it.
                        // Assuming getAll returns everything or paginated list.
                        return ClientActions.loadClientsSuccess({ response });
                    }),
                    catchError(error => of(ClientActions.loadClientsFailure({ error })))
                )
            )
        )
    );

    loadClient$ = createEffect(() =>
        this.actions$.pipe(
            ofType(ClientActions.loadClient),
            mergeMap(({ id }) =>
                this.clientService.getById(id).pipe(
                    map(client => ClientActions.loadClientSuccess({ client })),
                    catchError(error => of(ClientActions.loadClientFailure({ error })))
                )
            )
        )
    );

    createClient$ = createEffect(() =>
        this.actions$.pipe(
            ofType(ClientActions.createClient),
            mergeMap(({ client }) =>
                this.clientService.create(client).pipe(
                    map(newClient => {
                        this.notificationService.success('Client créé avec succès');
                        this.router.navigate(['/clients']);
                        return ClientActions.createClientSuccess({ client: newClient });
                    }),
                    catchError(error => {
                        this.notificationService.error('Erreur lors de la création');
                        return of(ClientActions.createClientFailure({ error }));
                    })
                )
            )
        )
    );

    updateClient$ = createEffect(() =>
        this.actions$.pipe(
            ofType(ClientActions.updateClient),
            mergeMap(({ id, client }) =>
                this.clientService.update(id, client).pipe(
                    map(updatedClient => {
                        this.notificationService.success('Client mis à jour');
                        this.router.navigate(['/clients']);
                        return ClientActions.updateClientSuccess({ client: updatedClient });
                    }),
                    catchError(error => {
                        this.notificationService.error('Erreur lors de la mise à jour');
                        return of(ClientActions.updateClientFailure({ error }));
                    })
                )
            )
        )
    );

    deleteClient$ = createEffect(() =>
        this.actions$.pipe(
            ofType(ClientActions.deleteClient),
            mergeMap(({ id }) =>
                this.clientService.delete(id).pipe(
                    map(() => {
                        this.notificationService.success('Client supprimé');
                        return ClientActions.deleteClientSuccess({ id });
                    }),
                    catchError(error => {
                        this.notificationService.error('Erreur lors de la suppression');
                        return of(ClientActions.deleteClientFailure({ error }));
                    })
                )
            )
        )
    );
}
