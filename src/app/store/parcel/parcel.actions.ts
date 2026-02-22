import { createAction, props } from '@ngrx/store';
import { Parcel } from '../../features/parcels/models/parcel.model';
import { PagedResponse } from '../../core/models/paged-response.model';

// Load Parcels
export const loadParcels = createAction(
    '[Parcel] Load Parcels',
    props<{ page?: number; size?: number; filters?: any }>()
);

export const loadParcelsSuccess = createAction(
    '[Parcel] Load Parcels Success',
    props<{ response: PagedResponse<Parcel> }>()
);

export const loadParcelsFailure = createAction(
    '[Parcel] Load Parcels Failure',
    props<{ error: any }>()
);

// Load Single Parcel
export const loadParcel = createAction(
    '[Parcel] Load Parcel',
    props<{ id: string }>()
);

export const loadParcelSuccess = createAction(
    '[Parcel] Load Parcel Success',
    props<{ parcel: Parcel }>()
);

export const loadParcelFailure = createAction(
    '[Parcel] Load Parcel Failure',
    props<{ error: any }>()
);

// Create Parcel
export const createParcel = createAction(
    '[Parcel] Create Parcel',
    props<{ parcel: any }>()
);

export const createParcelSuccess = createAction(
    '[Parcel] Create Parcel Success',
    props<{ parcel: Parcel }>()
);

export const createParcelFailure = createAction(
    '[Parcel] Create Parcel Failure',
    props<{ error: any }>()
);

// Update Parcel
export const updateParcel = createAction(
    '[Parcel] Update Parcel',
    props<{ id: string; parcel: any }>()
);

export const updateParcelSuccess = createAction(
    '[Parcel] Update Parcel Success',
    props<{ parcel: Parcel }>()
);

export const updateParcelFailure = createAction(
    '[Parcel] Update Parcel Failure',
    props<{ error: any }>()
);

// Delete Parcel
export const deleteParcel = createAction(
    '[Parcel] Delete Parcel',
    props<{ id: number }>()
);

export const deleteParcelSuccess = createAction(
    '[Parcel] Delete Parcel Success',
    props<{ id: number }>()
);

export const deleteParcelFailure = createAction(
    '[Parcel] Delete Parcel Failure',
    props<{ error: any }>()
);
