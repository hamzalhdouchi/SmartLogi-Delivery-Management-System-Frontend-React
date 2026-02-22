import { Routes } from '@angular/router';
import { ZoneListComponent } from './zone-list/zone-list.component';
import { ZoneFormComponent } from './zone-form/zone-form.component';
import { ZoneDetailComponent } from './zone-detail/zone-detail.component';

export const ZONES_ROUTES: Routes = [
    { path: '', component: ZoneListComponent },
    { path: 'new', component: ZoneFormComponent },
    { path: 'edit/:id', component: ZoneFormComponent },
    { path: ':id', component: ZoneDetailComponent }
];
