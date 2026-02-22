import { createFeatureSelector, createSelector } from '@ngrx/store';
import { ClientState, selectAll } from './client.reducer';

export const selectClientState = createFeatureSelector<ClientState>('client');

export const selectAllClients = createSelector(
    selectClientState,
    selectAll
);

export const selectClientLoading = createSelector(
    selectClientState,
    (state) => state.loading
);

export const selectClientPagination = createSelector(
    selectClientState,
    (state) => state.pagination
);

export const selectCurrentClient = createSelector(
    selectClientState,
    (state) => state.selectedClientId ? state.entities[state.selectedClientId] : null
);
