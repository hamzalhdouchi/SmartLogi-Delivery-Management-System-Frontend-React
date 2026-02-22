import { Routes } from '@angular/router';

export const DRIVERS_ROUTES: Routes = [
    {
        path: '',
        loadComponent: () => import('./driver-list/driver-list.component').then(m => m.DriverListComponent)
    },
    {
        path: 'edit/:id',
        loadComponent: () => import('./driver-form/driver-form.component').then(m => m.DriverFormComponent)
    },
    {
        path: ':id',
        loadComponent: () => import('./driver-detail/driver-detail.component').then(m => m.DriverDetailComponent)
    }
];
