import { Routes } from '@angular/router';
import { DashboardComponent } from './dashboard.component';
import { ManagerDashboardComponent } from './manager-dashboard/manager-dashboard.component';
import { DriverDashboardComponent } from './driver-dashboard/driver-dashboard.component';
import { ClientDashboardComponent } from './client-dashboard/client-dashboard.component';
import { RecipientDashboardComponent } from './recipient-dashboard/recipient-dashboard.component';

export const DASHBOARD_ROUTES: Routes = [
    { path: '', component: DashboardComponent },
    { path: 'manager', component: ManagerDashboardComponent },
    { path: 'driver', component: DriverDashboardComponent },
    { path: 'client', component: ClientDashboardComponent },
    { path: 'recipient', component: RecipientDashboardComponent }
];
