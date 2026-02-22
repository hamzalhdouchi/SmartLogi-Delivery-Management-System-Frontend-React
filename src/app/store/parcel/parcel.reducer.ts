import { createReducer, on } from '@ngrx/store';
import { EntityState, EntityAdapter, createEntityAdapter } from '@ngrx/entity';
import { Parcel } from '../../features/parcels/models/parcel.model';
import * as ParcelActions from './parcel.actions';

export interface ParcelState extends EntityState<Parcel> {
    // Additional properties
    selectedId: string | number | null;
    loading: boolean;
    error: any;
    pagination: {
        page: number;
        size: number;
        totalElements: number;
        totalPages: number;
    };
}

export const adapter: EntityAdapter<Parcel> = createEntityAdapter<Parcel>();

export const initialState: ParcelState = adapter.getInitialState({
    selectedId: null,
    loading: false,
    error: null,
    pagination: {
        page: 0,
        size: 10,
        totalElements: 0,
        totalPages: 0
    }
});

export const parcelReducer = createReducer(
    initialState,

    // Load Parcels
    on(ParcelActions.loadParcels, (state) => ({
        ...state,
        loading: true,
        error: null
    })),
    on(ParcelActions.loadParcelsSuccess, (state, { response }) => {
        return adapter.setAll(response.content, {
            ...state,
            loading: false,
            pagination: {
                page: response.number,
                size: response.size,
                totalElements: response.totalElements,
                totalPages: response.totalPages
            }
        });
    }),
    on(ParcelActions.loadParcelsFailure, (state, { error }) => ({
        ...state,
        loading: false,
        error
    })),

    // Load Single
    on(ParcelActions.loadParcel, (state) => ({ ...state, loading: true, error: null })),
    on(ParcelActions.loadParcelSuccess, (state, { parcel }) => {
        return adapter.upsertOne(parcel, { ...state, loading: false, selectedId: parcel.id ?? null });
    }),
    on(ParcelActions.loadParcelFailure, (state, { error }) => ({ ...state, loading: false, error })),

    // Create
    on(ParcelActions.createParcel, (state) => ({ ...state, loading: true })),
    on(ParcelActions.createParcelSuccess, (state, { parcel }) => {
        return adapter.addOne(parcel, { ...state, loading: false });
    }),
    on(ParcelActions.createParcelFailure, (state, { error }) => ({ ...state, loading: false, error })),

    // Update
    on(ParcelActions.updateParcel, (state) => ({ ...state, loading: true })),
    on(ParcelActions.updateParcelSuccess, (state, { parcel }) => {
        return adapter.upsertOne(parcel, { ...state, loading: false });
    }),
    on(ParcelActions.updateParcelFailure, (state, { error }) => ({ ...state, loading: false, error })),

    // Delete
    on(ParcelActions.deleteParcel, (state) => ({ ...state, loading: true })),
    on(ParcelActions.deleteParcelSuccess, (state, { id }) => {
        return adapter.removeOne(id, { ...state, loading: false });
    }),
    on(ParcelActions.deleteParcelFailure, (state, { error }) => ({ ...state, loading: false, error }))
);

export const {
    selectIds,
    selectEntities,
    selectAll,
    selectTotal,
} = adapter.getSelectors();
