import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { ParcelService } from '../../parcels/services/parcel.service';
import { AuthService } from '../../../core/services/auth.service';

@Component({
    selector: 'app-recipient-dashboard',
    standalone: true,
    imports: [CommonModule, RouterModule],
    templateUrl: './recipient-dashboard.component.html'
})
export class RecipientDashboardComponent implements OnInit, OnDestroy {
    parcels: any[] = [];
    isLoading = false;
    userEmail = '';
    private destroy$ = new Subject<void>();

    constructor(
        private parcelService: ParcelService,
        private authService: AuthService
    ) { }

    ngOnInit(): void {
        const user = this.authService.getStoredUser();
        if (user) {
            this.userEmail = user.email || '';
            this.loadParcels(String(user.id));
        }
    }

    loadParcels(destinataireId: string): void {
        this.isLoading = true;
        this.parcelService.getParcelsByDestinataire(destinataireId)
            .pipe(takeUntil(this.destroy$))
            .subscribe({
                next: (parcels) => {
                    this.parcels = parcels;
                    this.isLoading = false;
                },
                error: (error) => {
                    console.error('Error loading parcels:', error);
                    this.isLoading = false;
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

    logout(): void {
        this.authService.logout();
    }

    ngOnDestroy(): void {
        this.destroy$.next();
        this.destroy$.complete();
    }
}
