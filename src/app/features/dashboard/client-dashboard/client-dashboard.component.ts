import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { ParcelService } from '../../parcels/services/parcel.service';
import { Parcel, ParcelStatus } from '../../parcels/models/parcel.model';
import { LoadingService } from '../../../core/services';


@Component({
    selector: 'app-client-dashboard',
    standalone: true,
    imports: [CommonModule, RouterModule],
    templateUrl: './client-dashboard.component.html'
})
export class ClientDashboardComponent implements OnInit, OnDestroy {
    myParcels: any[] = [];
    private destroy$ = new Subject<void>();

    constructor(
        private parcelService: ParcelService,
        private router: Router
    ) { }

    ngOnInit(): void {
        console.log("client dashbord")
        this.loadMyParcels();
    }

    loadMyParcels(): void {
        this.parcelService.getMyParcels()
            .pipe(takeUntil(this.destroy$))
            .subscribe({
                next: (response: any) => {
                    console.log('API Response:', response);
                    if (Array.isArray(response)) {
                        this.myParcels = response;
                    } else if (response && response.data) {
                        this.myParcels = response.data;
                    } else if (response && response.content) {
                        this.myParcels = response.content;
                    } else {
                        this.myParcels = [];
                    }
                    console.log('myParcels:', this.myParcels);
                },
                error: (error) => console.error('Error loading parcels:', error)
            });
    }

    createNewDelivery(): void {
        this.router.navigate(['/parcels/new']);
    }

    trackParcel(parcel: any): void {
        this.router.navigate(['/parcels', parcel.id]);
    }

    editParcel(parcel: any): void {
        this.router.navigate(['/parcels/edit', parcel.id]);
    }

    cancelParcel(parcel: any): void {
        if (confirm('Êtes-vous sûr de vouloir annuler ce colis ?')) {
            this.parcelService.updateStatus(parcel.id, 'ANNULE' as any)
                .pipe(takeUntil(this.destroy$))
                .subscribe({
                    next: () => {
                        parcel.statut = 'ANNULE';
                        console.log('Colis annulé avec succès');
                    },
                    error: (error) => console.error('Erreur lors de l\'annulation:', error)
                });
        }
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
        return classes[status] || 'bg-gray-100 text-gray-700';
    }

    getStatusDotClass(status: string): string {
        const classes: { [key: string]: string } = {
            'CREE': 'bg-blue-500',
            'EN_ATTENTE': 'bg-yellow-500',
            'EN_COURS': 'bg-indigo-500',
            'EN_TRANSIT': 'bg-purple-500',
            'LIVRE': 'bg-green-500',
            'ANNULE': 'bg-red-500',
            'RETOURNE': 'bg-gray-500'
        };
        return classes[status] || 'bg-gray-500';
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

    getPriorityClass(priority: string): string {
        const classes: { [key: string]: string } = {
            'HAUTE': 'bg-red-100 text-red-700',
            'NORMALE': 'bg-blue-100 text-blue-700',
            'BASSE': 'bg-gray-100 text-gray-600'
        };
        return classes[priority] || 'bg-gray-100 text-gray-600';
    }

    ngOnDestroy(): void {
        this.destroy$.next();
        this.destroy$.complete();
    }
}
