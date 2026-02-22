import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Store } from '@ngrx/store';
import { combineLatest, Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { ZoneService } from '../../zones/services/zone.service';
import { Livreur } from '../models/livreur.model';
import { Zone } from '../../zones/models/zone.model';
import * as DriverActions from '../../../store/driver/driver.actions';
import * as DriverSelectors from '../../../store/driver/driver.selectors';

@Component({
  selector: 'app-driver-list',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './driver-list.component.html'
})
export class DriverListComponent implements OnInit {
  private store = inject(Store);
  private zoneService = inject(ZoneService); // Keep zone service direct or move to store later if needed
  private router = inject(Router);

  drivers$ = this.store.select(DriverSelectors.selectAllDrivers);
  loading$ = this.store.select(DriverSelectors.selectDriverLoading);
  pagination$ = this.store.select(DriverSelectors.selectDriverPagination);

  zones: Zone[] = [];
  searchTerm = '';
  selectedZoneId = '';

  // Derived state for UI (filtered drivers)
  // Ideally filtering happens on backend or in selector. For now, let's keep client-side filter logic if pagination fetches all or current page.
  // Warning: If backend pagination is used, client-side filtering only filters the current page!
  // The original code used getAllPaginated or getByZone. Actions support this.

  filteredDrivers$: Observable<Livreur[]> = combineLatest([
    this.drivers$,
    // We can add search term stream here if we want reactive local filtering, 
    // but the store action LoadDrivers accepts search/zone params for backend filtering.
    // Let's assume we want to trigger backend search.
  ]).pipe(
    map(([drivers]) => drivers) // Just return drivers, filtering handled by action parameters
  );

  constructor() { }

  ngOnInit(): void {
    this.loadZones();
    this.loadDrivers();
  }

  loadZones(): void {
    this.zoneService.getAll().subscribe(zones => this.zones = zones);
  }

  loadDrivers(): void {
    // Dispatch load action with current filters
    this.store.dispatch(DriverActions.loadDrivers({
      page: 0,
      size: 10,
      zoneId: this.selectedZoneId,
      search: this.searchTerm
    }));
  }

  onSearchChange(): void {
    this.loadDrivers();
  }

  onZoneChange(): void {
    this.loadDrivers();
  }

  onPageChange(page: number): void {
    // Need to handle pagination state
    this.store.dispatch(DriverActions.loadDrivers({
      page,
      size: 10,
      zoneId: this.selectedZoneId,
      search: this.searchTerm
    }));
  }

  viewDetails(livreur: Livreur): void {
    this.router.navigate(['/drivers', livreur.id]);
  }

  editLivreur(livreur: Livreur): void {
    this.router.navigate(['/drivers/edit', livreur.id]);
  }

  deleteLivreur(livreur: Livreur): void {
    if (confirm(`Êtes-vous sûr de vouloir supprimer le livreur "${livreur.prenom} ${livreur.nom}" ?`)) {
      this.store.dispatch(DriverActions.deleteDriver({ id: livreur.id }));
    }
  }

  resetFilters(): void {
    this.searchTerm = '';
    this.selectedZoneId = '';
    this.loadDrivers();
  }
}

