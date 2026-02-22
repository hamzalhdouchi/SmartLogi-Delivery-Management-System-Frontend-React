import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router, ActivatedRoute } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { ClientService } from '../services/client.service';
import { ClientExpediteur } from '../models/client.model';
import { NotificationService } from '../../../core/services/notification.service';

@Component({
    selector: 'app-client-detail',
    standalone: true,
    imports: [CommonModule, RouterModule],
    templateUrl: './client-detail.component.html'
})
export class ClientDetailComponent implements OnInit, OnDestroy {
    client: ClientExpediteur | null = null;
    isLoading = false;
    showDeleteModal = false;
    private destroy$ = new Subject<void>();

    constructor(
        private clientService: ClientService,
        private router: Router,
        private route: ActivatedRoute,
        private notificationService: NotificationService
    ) { }

    ngOnInit(): void {
        const id = this.route.snapshot.paramMap.get('id');
        if (id) {
            this.loadClient(id);
        }
    }

    loadClient(id: string): void {
        this.isLoading = true;
        this.clientService.getById(id)
            .pipe(takeUntil(this.destroy$))
            .subscribe({
                next: (client) => {
                    this.client = client;
                    this.isLoading = false;
                },
                error: (error) => {
                    console.error('Error loading client:', error);
                    this.notificationService.error('Erreur lors du chargement du client');
                    this.isLoading = false;
                }
            });
    }

    editClient(): void {
        if (this.client) {
            this.router.navigate(['/clients', this.client.id, 'edit']);
        }
    }

    confirmDelete(): void {
        this.showDeleteModal = true;
    }

    cancelDelete(): void {
        this.showDeleteModal = false;
    }

    deleteClient(): void {
        if (!this.client) return;

        this.clientService.delete(this.client.id)
            .pipe(takeUntil(this.destroy$))
            .subscribe({
                next: () => {
                    this.notificationService.success('Client supprimé avec succès');
                    this.router.navigate(['/clients']);
                },
                error: (error) => {
                    console.error('Error deleting client:', error);
                    this.notificationService.error('Erreur lors de la suppression');
                }
            });
    }

    ngOnDestroy(): void {
        this.destroy$.next();
        this.destroy$.complete();
    }
}
