import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Subject, takeUntil, debounceTime, distinctUntilChanged } from 'rxjs';
import { ParcelService } from '../../parcels/services/parcel.service';
import { ClientService } from '../../clients/services/client.service';
import { ClientExpediteur } from '../../clients/models/client.model';
import { NotificationService } from '../../../core/services/notification.service';

@Component({
    selector: 'app-manager-dashboard',
    standalone: true,
    imports: [CommonModule, RouterModule, FormsModule],
    templateUrl: './manager-dashboard.component.html'
})
export class ManagerDashboardComponent implements OnInit, OnDestroy {
    // Clients
    clients: ClientExpediteur[] = [];
    allClients: ClientExpediteur[] = [];
    clientSearchTerm = '';
    isLoadingClients = false;
    currentPage = 0;
    pageSize = 10;
    totalClients = 0;
    totalPages = 0;

    // Recent Parcels
    recentParcels: any[] = [];
    isLoadingParcels = false;

    // Active Tab
    activeTab: 'clients' | 'parcels' = 'clients';

    // Delete Modal
    showDeleteModal = false;
    clientToDelete: ClientExpediteur | null = null;

    private destroy$ = new Subject<void>();
    private searchSubject = new Subject<string>();

    constructor(
        private parcelService: ParcelService,
        private clientService: ClientService,
        private notificationService: NotificationService
    ) { }

    ngOnInit(): void {
        this.loadClients();
        this.loadRecentParcels();
        this.setupSearch();
    }

    setupSearch(): void {
        this.searchSubject.pipe(
            debounceTime(300),
            distinctUntilChanged(),
            takeUntil(this.destroy$)
        ).subscribe(term => {
            this.filterClients(term);
        });
    }

    setActiveTab(tab: 'clients' | 'parcels'): void {
        this.activeTab = tab;
    }

    loadClients(): void {
        this.isLoadingClients = true;
        this.clientService.getAll(this.currentPage, this.pageSize)  
            .pipe(takeUntil(this.destroy$))
            .subscribe({
                next: (response) => {
                    if (response.content) {
                        this.allClients = response.content;
                        this.totalClients = response.totalElements;
                        this.totalPages = response.totalPages;
                    } else if (Array.isArray(response)) {
                        this.allClients = response;
                        this.totalClients = response.length;
                    }
                    this.clients = [...this.allClients];
                    this.isLoadingClients = false;
                },
                error: (error) => {
                    console.error('Error loading clients:', error);
                    this.isLoadingClients = false;
                }
            });
    }

    loadRecentParcels(): void {
        this.isLoadingParcels = true;
        this.parcelService.getAllParcels(0, 5)
            .pipe(takeUntil(this.destroy$))
            .subscribe({
                next: (response) => {
                    if (response.content) {
                        this.recentParcels = response.content;
                    } else if (Array.isArray(response)) {
                        this.recentParcels = response;
                    }
                    this.isLoadingParcels = false;
                },
                error: (error) => {
                    console.error('Error loading parcels:', error);
                    this.isLoadingParcels = false;
                }
            });
    }

    onClientSearchChange(): void {
        this.searchSubject.next(this.clientSearchTerm);
    }

    filterClients(term: string): void {
        if (!term.trim()) {
            this.clients = [...this.allClients];
            return;
        }
        const lowerTerm = term.toLowerCase();
        this.clients = this.allClients.filter(client =>
            client.nom?.toLowerCase().includes(lowerTerm) ||
            client.prenom?.toLowerCase().includes(lowerTerm) ||
            client.email?.toLowerCase().includes(lowerTerm) ||
            client.telephone?.includes(term)
        );
    }

    confirmDeleteClient(client: ClientExpediteur): void {
        this.clientToDelete = client;
        this.showDeleteModal = true;
    }

    cancelDelete(): void {
        this.showDeleteModal = false;
        this.clientToDelete = null;
    }

    deleteClient(): void {
        if (!this.clientToDelete) return;

        this.clientService.delete(this.clientToDelete.id)
            .pipe(takeUntil(this.destroy$))
            .subscribe({
                next: () => {
                    this.notificationService.success('Client supprimé avec succès');
                    this.loadClients();
                    this.cancelDelete();
                },
                error: (error) => {
                    console.error('Error deleting client:', error);
                    this.notificationService.error('Erreur lors de la suppression');
                }
            });
    }

    goToPage(page: number): void {
        if (page >= 0 && page < this.totalPages) {
            this.currentPage = page;
            this.loadClients();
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
            'RETOURNE': 'bg-gray-100 text-gray-700',
            'PENDING': 'bg-yellow-100 text-yellow-700',
            'DELIVERED': 'bg-green-100 text-green-700'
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
            'RETOURNE': 'Retourné',
            'PENDING': 'En attente',
            'DELIVERED': 'Livré'
        };
        return labels[status] || status;
    }

    ngOnDestroy(): void {
        this.destroy$.next();
        this.destroy$.complete();
    }
}
