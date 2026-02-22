import { createAction, props } from '@ngrx/store';
import { ClientExpediteur, ClientExpediteurUpdate } from '../../features/clients/models/client.model';

export const loadClients = createAction(
    '[Client] Load Clients',
    props<{ page: number; size: number; search?: string }>()
);

export const loadClientsSuccess = createAction(
    '[Client] Load Clients Success',
    props<{ response: any }>() // response typically has content, totalElements, etc.
);

export const loadClientsFailure = createAction(
    '[Client] Load Clients Failure',
    props<{ error: any }>()
);

export const loadClient = createAction(
    '[Client] Load Client',
    props<{ id: string }>()
);

export const loadClientSuccess = createAction(
    '[Client] Load Client Success',
    props<{ client: ClientExpediteur }>()
);

export const loadClientFailure = createAction(
    '[Client] Load Client Failure',
    props<{ error: any }>()
);

export const createClient = createAction(
    '[Client] Create Client',
    props<{ client: any }>()
);

export const createClientSuccess = createAction(
    '[Client] Create Client Success',
    props<{ client: ClientExpediteur }>()
);

export const createClientFailure = createAction(
    '[Client] Create Client Failure',
    props<{ error: any }>()
);

export const updateClient = createAction(
    '[Client] Update Client',
    props<{ id: string; client: ClientExpediteurUpdate }>()
);

export const updateClientSuccess = createAction(
    '[Client] Update Client Success',
    props<{ client: ClientExpediteur }>()
);

export const updateClientFailure = createAction(
    '[Client] Update Client Failure',
    props<{ error: any }>()
);

export const deleteClient = createAction(
    '[Client] Delete Client',
    props<{ id: string }>()
);

export const deleteClientSuccess = createAction(
    '[Client] Delete Client Success',
    props<{ id: string }>()
);

export const deleteClientFailure = createAction(
    '[Client] Delete Client Failure',
    props<{ error: any }>()
);
