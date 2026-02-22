import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Subject, takeUntil } from 'rxjs';
import { ParcelService } from '../../parcels/services/parcel.service';
import { Parcel, ParcelStatus, Priority } from '../../parcels/models/parcel.model';

@Component({
    selector: 'app-driver-dashboard',
    standalone: true,
    imports: [CommonModule, RouterModule, FormsModule],
    templateUrl: './driver-dashboard.component.html',
    styleUrls: ['./driver-dashboard.component.css']
})
export class DriverDashboardComponent implements OnInit, OnDestroy {
    assignedParcels: any[] = [];
    filteredParcels: any[] = [];
    statusFilter = '';
    priorityFilter = '';
    isLoading = false;
    private destroy$ = new Subject<void>();

    // French status options for filter dropdown
    statusOptions = ['CREE', 'EN_ATTENTE', 'EN_COURS', 'EN_TRANSIT', 'LIVRE', 'ANNULE', 'RETOURNE'];
    priorityOptions = ['HAUTE', 'NORMALE', 'BASSE'];

    constructor(private parcelService: ParcelService) { }

    ngOnInit(): void {
        this.loadAssignedParcels();
    }

    loadAssignedParcels(): void {
        this.isLoading = true;
        // Use getParcelsByLivreur to get parcels assigned to this driver
        this.parcelService.getParcelsByLivreur()
            .pipe(takeUntil(this.destroy$))
            .subscribe({
                next: (parcels) => {
                    this.assignedParcels = parcels;
                    this.applyFilters();
                    this.isLoading = false;
                },
                error: (error) => {
                    console.error('Error loading assigned parcels:', error);
                    this.isLoading = false;
                }
            });
    }

    applyFilters(): void {
        this.filteredParcels = this.assignedParcels.filter(parcel => {
            const statusMatch = !this.statusFilter || parcel.statut === this.statusFilter;
            const priorityMatch = !this.priorityFilter || parcel.priorite === this.priorityFilter;
            return statusMatch && priorityMatch;
        });
    }

    quickStatusUpdate(parcelId: number, newStatus: string): void {
        this.parcelService.updateParcelStatus(parcelId, newStatus)
            .pipe(takeUntil(this.destroy$))
            .subscribe({
                next: () => {
                    this.loadAssignedParcels();
                },
                error: (error) => {
                    console.error('Error updating status:', error);
                    alert('Erreur lors de la mise à jour du statut');
                }
            });
    }

    getStatusBadgeClass(status: string): string {
        const classes: { [key: string]: string } = {
            'CREE': 'bg-blue-100 text-blue-700',
            'EN_ATTENTE': 'bg-yellow-100 text-yellow-700',
            'EN_COURS': 'bg-indigo-100 text-indigo-700',
            'EN_TRANSIT': 'bg-purple-100 text-purple-700',
            'LIVRE': 'bg-green-100 text-green-700',
            'ANNULE': 'bg-red-100 text-red-700',
            'RETOURNE': 'bg-gray-100 text-gray-700'
        };
        return classes[status] || 'bg-gray-100 text-gray-600';
    }

    getStatusLabel(status: string): string {
        const labels: { [key: string]: string } = {
            'CREE': 'Créé',
            'EN_ATTENTE': 'En attente',
            'EN_COURS': 'En cours',
            'EN_TRANSIT': 'En transit',
            'LIVRE': 'Livré',
            'ANNULE': 'Annulé',
            'RETOURNE': 'Retourné'
        };
        return labels[status] || status;
    }

    getCountByStatus(status: string): number {
        return this.assignedParcels.filter(p => p.statut === status).length;
    }

    getPriorityBadgeClass(priority: Priority): string {
        const classes: { [key: string]: string } = {
            LOW: 'bg-secondary',
            NORMAL: 'bg-primary',
            HIGH: 'bg-warning',
            URGENT: 'bg-danger'
        };
        return classes[priority] || 'bg-secondary';
    }

    ngOnDestroy(): void {
        this.destroy$.next();
        this.destroy$.complete();
    }
}
