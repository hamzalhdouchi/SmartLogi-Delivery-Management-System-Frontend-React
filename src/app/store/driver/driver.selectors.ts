import { createFeatureSelector, createSelector } from '@ngrx/store';
import { DriverState, selectAll } from './driver.reducer';

export const selectDriverState = createFeatureSelector<DriverState>('driver');

export const selectAllDrivers = createSelector(
    selectDriverState,
    selectAll
);

export const selectDriverLoading = createSelector(
    selectDriverState,
    (state) => state.loading
);

export const selectDriverPagination = createSelector(
    selectDriverState,
    (state) => state.pagination
);

export const selectCurrentDriver = createSelector(
    selectDriverState,
    (state) => state.selectedDriverId ? state.entities[state.selectedDriverId] : null
);
