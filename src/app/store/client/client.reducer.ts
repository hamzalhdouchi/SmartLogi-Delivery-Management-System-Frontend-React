import { createReducer, on } from '@ngrx/store';
import { EntityState, EntityAdapter, createEntityAdapter } from '@ngrx/entity';
import { ClientExpediteur } from '../../features/clients/models/client.model';
import * as ClientActions from './client.actions';

export interface ClientState extends EntityState<ClientExpediteur> {
    loading: boolean;
    error: any;
    selectedClientId: string | null;
    pagination: {
        page: number;
        size: number;
        totalElements: number;
        totalPages: number;
    };
}

export const adapter: EntityAdapter<ClientExpediteur> = createEntityAdapter<ClientExpediteur>();

export const initialState: ClientState = adapter.getInitialState({
    loading: false,
    error: null,
    selectedClientId: null,
    pagination: {
        page: 0,
        size: 10,
        totalElements: 0,
        totalPages: 0
    }
});

export const clientReducer = createReducer(
    initialState,

    // Load Clients
    on(ClientActions.loadClients, (state) => ({ ...state, loading: true })),
    on(ClientActions.loadClientsSuccess, (state, { response }) => {
        // Handle response structure depending on service
        const content = response.content || (Array.isArray(response) ? response : []);
        const totalElements = response.totalElements || content.length;
        const totalPages = response.totalPages || 1;

        return adapter.setAll(content, {
            ...state,
            loading: false,
            pagination: {
                page: response.number || 0,
                size: response.size || content.length,
                totalElements,
                totalPages
            }
        });
    }),
    on(ClientActions.loadClientsFailure, (state, { error }) => ({ ...state, loading: false, error })),

    // Load Single Client
    on(ClientActions.loadClient, (state) => ({ ...state, loading: true })),
    on(ClientActions.loadClientSuccess, (state, { client }) =>
        adapter.upsertOne(client, { ...state, loading: false, selectedClientId: client.id })
    ),
    on(ClientActions.loadClientFailure, (state, { error }) => ({ ...state, loading: false, error })),

    // Create
    on(ClientActions.createClient, (state) => ({ ...state, loading: true })),
    on(ClientActions.createClientSuccess, (state, { client }) => adapter.addOne(client, { ...state, loading: false })),
    on(ClientActions.createClientFailure, (state, { error }) => ({ ...state, loading: false, error })),

    // Update
    on(ClientActions.updateClient, (state) => ({ ...state, loading: true })),
    on(ClientActions.updateClientSuccess, (state, { client }) => adapter.updateOne({ id: client.id, changes: client }, { ...state, loading: false })),
    on(ClientActions.updateClientFailure, (state, { error }) => ({ ...state, loading: false, error })),

    // Delete
    on(ClientActions.deleteClient, (state) => ({ ...state, loading: true })),
    on(ClientActions.deleteClientSuccess, (state, { id }) => adapter.removeOne(id, { ...state, loading: false })),
    on(ClientActions.deleteClientFailure, (state, { error }) => ({ ...state, loading: false, error }))
);

export const {
    selectIds,
    selectEntities,
    selectAll,
    selectTotal,
} = adapter.getSelectors();
