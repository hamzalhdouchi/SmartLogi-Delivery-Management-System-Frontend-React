import { createFeatureSelector, createSelector } from '@ngrx/store';
import { ParcelState, selectAll, selectEntities } from './parcel.reducer';

export const selectParcelState = createFeatureSelector<ParcelState>('parcel');

export const selectAllParcels = createSelector(
    selectParcelState,
    selectAll
);

export const selectParcelEntities = createSelector(
    selectParcelState,
    selectEntities
);

export const selectParcelLoading = createSelector(
    selectParcelState,
    (state) => state.loading
);

export const selectParcelError = createSelector(
    selectParcelState,
    (state) => state.error
);

export const selectParcelPagination = createSelector(
    selectParcelState,
    (state) => state.pagination
);

export const selectSelectedParcelId = createSelector(
    selectParcelState,
    (state) => state.selectedId
);

export const selectSelectedParcel = createSelector(
    selectParcelEntities,
    selectSelectedParcelId,
    (entities, selectedId) => selectedId ? entities[selectedId] : null
);
