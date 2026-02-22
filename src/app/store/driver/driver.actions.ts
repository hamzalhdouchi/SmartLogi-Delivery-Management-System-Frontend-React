import { createAction, props } from '@ngrx/store';
import { Livreur, LivreurPage } from '../../features/drivers/models/livreur.model';

export const loadDrivers = createAction(
    '[Driver] Load Drivers',
    props<{ page: number; size: number; zoneId?: string; search?: string }>()
);

export const loadDriversSuccess = createAction(
    '[Driver] Load Drivers Success',
    props<{ response: LivreurPage }>()
);

export const loadDriversFailure = createAction(
    '[Driver] Load Drivers Failure',
    props<{ error: any }>()
);

export const loadDriver = createAction(
    '[Driver] Load Driver',
    props<{ id: string }>()
);

export const loadDriverSuccess = createAction(
    '[Driver] Load Driver Success',
    props<{ driver: Livreur }>()
);

export const loadDriverFailure = createAction(
    '[Driver] Load Driver Failure',
    props<{ error: any }>()
);

export const createDriver = createAction(
    '[Driver] Create Driver',
    props<{ driver: any }>()
);

export const createDriverSuccess = createAction(
    '[Driver] Create Driver Success',
    props<{ driver: Livreur }>()
);

export const createDriverFailure = createAction(
    '[Driver] Create Driver Failure',
    props<{ error: any }>()
);

export const updateDriver = createAction(
    '[Driver] Update Driver',
    props<{ id: string; driver: any }>()
);

export const updateDriverSuccess = createAction(
    '[Driver] Update Driver Success',
    props<{ driver: Livreur }>()
);

export const updateDriverFailure = createAction(
    '[Driver] Update Driver Failure',
    props<{ error: any }>()
);

export const deleteDriver = createAction(
    '[Driver] Delete Driver',
    props<{ id: string }>()
);

export const deleteDriverSuccess = createAction(
    '[Driver] Delete Driver Success',
    props<{ id: string }>()
);

export const deleteDriverFailure = createAction(
    '[Driver] Delete Driver Failure',
    props<{ error: any }>()
);
