import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router, ActivatedRoute } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { LivreurService } from '../services/livreur.service';
import { LivreurDetailed } from '../models/livreur.model';

@Component({
    selector: 'app-driver-detail',
    standalone: true,
    imports: [CommonModule, RouterModule],
    templateUrl: './driver-detail.component.html'
})
export class DriverDetailComponent implements OnInit, OnDestroy {
    livreur: LivreurDetailed | null = null;
    isLoading = true;
    private destroy$ = new Subject<void>();

    constructor(
        private livreurService: LivreurService,
        private router: Router,
        private route: ActivatedRoute
    ) { }

    ngOnInit(): void {
        const id = this.route.snapshot.paramMap.get('id');
        if (id) {
            this.loadLivreur(id);
        } else {
            this.router.navigate(['/drivers']);
        }
    }

    loadLivreur(id: string): void {
        this.isLoading = true;
        this.livreurService.getByIdWithColis(id)
            .pipe(takeUntil(this.destroy$))
            .subscribe({
                next: (livreur) => {
                    this.livreur = livreur;
                    this.isLoading = false;
                },
                error: (error) => {
                    console.error('Error loading livreur:', error);
                    this.isLoading = false;
                    this.router.navigate(['/drivers']);
                }
            });
    }

    goBack(): void {
        this.router.navigate(['/drivers']);
    }

    editLivreur(): void {
        if (this.livreur) {
            this.router.navigate(['/drivers/edit', this.livreur.id]);
        }
    }

    getStatusBadgeClass(status: string): string {
        const classes: { [key: string]: string } = {
            'CREE': 'bg-gray-100 text-gray-700',
            'EN_ATTENTE': 'bg-amber-100 text-amber-700',
            'EN_COURS': 'bg-blue-100 text-blue-700',
            'EN_TRANSIT': 'bg-cyan-100 text-cyan-700',
            'LIVRE': 'bg-emerald-100 text-emerald-700',
            'ANNULE': 'bg-red-100 text-red-700',
            'RETOURNE': 'bg-purple-100 text-purple-700'
        };
        return classes[status] || 'bg-gray-100 text-gray-700';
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

    getPriorityBadgeClass(priority: string): string {
        const classes: { [key: string]: string } = {
            'HAUTE': 'bg-red-100 text-red-700',
            'NORMALE': 'bg-blue-100 text-blue-700',
            'BASSE': 'bg-gray-100 text-gray-700'
        };
        return classes[priority] || 'bg-gray-100 text-gray-700';
    }

    ngOnDestroy(): void {
        this.destroy$.next();
        this.destroy$.complete();
    }
}
