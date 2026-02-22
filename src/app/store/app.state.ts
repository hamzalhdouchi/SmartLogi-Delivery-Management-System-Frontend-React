import { ActionReducerMap } from '@ngrx/store';
import { AuthState, authReducer } from './auth/auth.reducer';
import { ParcelState, parcelReducer } from './parcel/parcel.reducer';
import { DriverState, driverReducer } from './driver/driver.reducer';
import { ClientState, clientReducer } from './client/client.reducer';

export interface AppState {
    auth: AuthState;
    parcel: ParcelState;
    driver: DriverState;
    client: ClientState;
}

export const ROOT_REDUCERS: ActionReducerMap<AppState> = {
    auth: authReducer,
    parcel: parcelReducer,
    driver: driverReducer,
    client: clientReducer
};


