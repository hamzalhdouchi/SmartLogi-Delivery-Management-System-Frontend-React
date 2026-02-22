import * as ParcelActions from './parcel.actions';
import { parcelReducer, initialState } from './parcel.reducer';

describe('Parcel Reducer', () => {
    it('should return initial state', () => {
        const action = { type: 'Unknown' };
        const state = parcelReducer(initialState, action);

        expect(state).toBe(initialState);
    });

    it('should set loading true on loadParcels', () => {
        const action = ParcelActions.loadParcels({ page: 0, size: 10 });
        const state = parcelReducer(initialState, action);

        expect(state.loading).toBe(true);
    });

    it('should update entities on loadParcelsSuccess', () => {
        const parcels = [{ id: 1, description: 'Test Parcel' }];
        const response = {
            content: parcels,
            totalElements: 1,
            totalPages: 1,
            size: 10,
            number: 0
        };
        const action = ParcelActions.loadParcelsSuccess({ response: response as any });
        const state = parcelReducer(initialState, action);

        expect(state.loading).toBe(false);
        expect(state.ids).toContain(1);
        expect(state.entities[1]).toEqual(parcels[0]);
        expect(state.pagination.totalElements).toBe(1);
    });
});
