import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Subject, takeUntil } from 'rxjs';
import { ZoneService } from '../services/zone.service';
import { Zone } from '../models/zone.model';

@Component({
  selector: 'app-zone-list',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './zone-list.component.html'
})
export class ZoneListComponent implements OnInit, OnDestroy {
  zones: Zone[] = [];
  filteredZones: Zone[] = [];
  searchTerm = '';
  isLoading = true;
  private destroy$ = new Subject<void>();

  constructor(
    private zoneService: ZoneService,
    private router: Router
  ) { }

  ngOnInit(): void {
    this.loadZones();
  }

  loadZones(): void {
    this.isLoading = true;
    this.zoneService.getAll()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (zones) => {
          this.zones = zones;
          this.filteredZones = zones;
          this.isLoading = false;
        },
        error: (error) => {
          console.error('Error loading zones:', error);
          this.isLoading = false;
        }
      });
  }

  filterZones(): void {
    this.filteredZones = this.zones.filter(zone => {
      const matchesSearch = !this.searchTerm ||
        zone.nom.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        zone.codePostal.toLowerCase().includes(this.searchTerm.toLowerCase());
      return matchesSearch;
    });
  }

  onSearchChange(): void {
    this.filterZones();
  }

  editZone(zone: Zone): void {
    this.router.navigate(['/zones/edit', zone.id]);
  }

  viewDetails(zone: Zone): void {
    this.router.navigate(['/zones', zone.id]);
  }

  deleteZone(zone: Zone): void {
    if (confirm(`Êtes-vous sûr de vouloir supprimer la zone "${zone.nom}" ?`)) {
      this.zoneService.delete(zone.id)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: () => {
            this.zones = this.zones.filter(z => z.id !== zone.id);
            this.filterZones();
          },
          error: (error) => {
            console.error('Error deleting zone:', error);
            alert(error.error?.message || 'Erreur lors de la suppression de la zone');
          }
        });
    }
  }

  createZone(): void {
    this.router.navigate(['/zones/new']);
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
