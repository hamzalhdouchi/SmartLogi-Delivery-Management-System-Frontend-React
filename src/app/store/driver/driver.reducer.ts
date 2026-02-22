import { createReducer, on } from '@ngrx/store';
import { EntityState, EntityAdapter, createEntityAdapter } from '@ngrx/entity';
import { Livreur } from '../../features/drivers/models/livreur.model';
import * as DriverActions from './driver.actions';

export interface DriverState extends EntityState<Livreur> {
    loading: boolean;
    error: any;
    selectedDriverId: string | null;
    pagination: {
        page: number;
        size: number;
        totalElements: number;
        totalPages: number;
    };
}

export const adapter: EntityAdapter<Livreur> = createEntityAdapter<Livreur>();

export const initialState: DriverState = adapter.getInitialState({
    loading: false,
    error: null,
    selectedDriverId: null,
    pagination: {
        page: 0,
        size: 10,
        totalElements: 0,
        totalPages: 0
    }
});

export const driverReducer = createReducer(
    initialState,

    // Load Drivers
    on(DriverActions.loadDrivers, (state) => ({ ...state, loading: true })),
    on(DriverActions.loadDriversSuccess, (state, { response }) =>
        adapter.setAll(response.content, {
            ...state,
            loading: false,
            pagination: {
                page: response.number,
                size: response.size,
                totalElements: response.totalElements,
                totalPages: response.totalPages
            }
        })
    ),
    on(DriverActions.loadDriversFailure, (state, { error }) => ({ ...state, loading: false, error })),

    // Load Single Driver
    on(DriverActions.loadDriver, (state) => ({ ...state, loading: true })),
    on(DriverActions.loadDriverSuccess, (state, { driver }) =>
        adapter.upsertOne(driver, { ...state, loading: false, selectedDriverId: driver.id })
    ),
    on(DriverActions.loadDriverFailure, (state, { error }) => ({ ...state, loading: false, error })),

    // Create
    on(DriverActions.createDriver, (state) => ({ ...state, loading: true })),
    on(DriverActions.createDriverSuccess, (state, { driver }) => adapter.addOne(driver, { ...state, loading: false })),
    on(DriverActions.createDriverFailure, (state, { error }) => ({ ...state, loading: false, error })),

    // Update
    on(DriverActions.updateDriver, (state) => ({ ...state, loading: true })),
    on(DriverActions.updateDriverSuccess, (state, { driver }) => adapter.updateOne({ id: driver.id, changes: driver }, { ...state, loading: false })),
    on(DriverActions.updateDriverFailure, (state, { error }) => ({ ...state, loading: false, error })),

    // Delete
    on(DriverActions.deleteDriver, (state) => ({ ...state, loading: true })),
    on(DriverActions.deleteDriverSuccess, (state, { id }) => adapter.removeOne(id, { ...state, loading: false })),
    on(DriverActions.deleteDriverFailure, (state, { error }) => ({ ...state, loading: false, error }))
);

export const {
    selectIds,
    selectEntities,
    selectAll,
    selectTotal,
} = adapter.getSelectors();
