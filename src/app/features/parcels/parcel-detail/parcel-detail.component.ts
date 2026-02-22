import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Subject, takeUntil } from 'rxjs';
import { ParcelService } from '../services/parcel.service';
import { LivreurService } from '../services/livreur.service';
import { ZoneService } from '../../zones/services/zone.service';
import { AuthService } from '../../../core/services/auth.service';
import { NotificationService } from '../../../core/services/notification.service';
import { Role } from '../../../core/models/role.enum';

@Component({
    selector: 'app-parcel-detail',
    standalone: true,
    imports: [CommonModule, RouterModule, FormsModule],
    templateUrl: './parcel-detail.component.html',
    styleUrls: ['./parcel-detail.component.css']
})
export class ParcelDetailComponent implements OnInit, OnDestroy {
    parcel: any = null;
    isLoading = true;   

    // Zone assignment
    showZoneModal = false;
    zones: any[] = [];
    selectedZoneId = '';
    isLoadingZones = false;
    isAssigningZone = false;

    // Livreur assignment
    showLivreurModal = false;
    livreurs: any[] = [];
    selectedLivreurId = '';
    isLoadingLivreurs = false;
    isAssigningLivreur = false;
    selectedLivreur: any = null;

    // Historique
    historique: any[] = [];
    isLoadingHistorique = false;

    // Status dropdown
    showStatusDropdown = false;

    private destroy$ = new Subject<void>();

    constructor(
        private route: ActivatedRoute,
        private router: Router,
        private parcelService: ParcelService,
        private livreurService: LivreurService,
        private zoneService: ZoneService,
        private authService: AuthService,
        private notificationService: NotificationService
    ) { }

    ngOnInit(): void {
        this.route.data.subscribe(({ parcel }) => {
            if (parcel) {
                this.parcel = parcel;
                this.isLoading = false;
                this.loadHistorique(parcel.id);
            }
        });
    }

    loadParcel(id: string): void {
        this.isLoading = true;
        this.parcelService.getParcelById(id)
            .pipe(takeUntil(this.destroy$))
            .subscribe({
                next: (response: any) => {
                    console.log(response);
                    this.parcel = response.data || response;
                    this.isLoading = false;
                    this.loadHistorique(id);
                },
                error: (error) => {
                    console.error('Error loading parcel:', error);
                    this.isLoading = false;
                    this.notificationService.error('Colis non trouvé');
                    this.router.navigate(['/parcels']);
                }
            });
    }

    loadHistorique(colisId: string): void {
        this.isLoadingHistorique = true;
        this.parcelService.getHistorique(colisId)
            .pipe(takeUntil(this.destroy$))
            .subscribe({
                next: (historique) => {
                    this.historique = historique || [];
                    this.isLoadingHistorique = false;
                },
                error: (error) => {
                    console.error('Error loading historique:', error);
                    this.historique = [];
                    this.isLoadingHistorique = false;
                }
            });
    }

    getStatusIcon(statut: string): string {
        const icons: { [key: string]: string } = {
            'CREE': 'fa-plus-circle',
            'EN_STOCK': 'fa-warehouse',
            'COLLECTE': 'fa-box',
            'EN_TRANSIT': 'fa-truck',
            'LIVRE': 'fa-check-circle'
        };
        return icons[statut] || 'fa-circle';
    }

    getStatusColor(statut: string): string {
        const colors: { [key: string]: string } = {
            'CREE': 'bg-blue-500',
            'EN_STOCK': 'bg-yellow-500',
            'COLLECTE': 'bg-indigo-500',
            'EN_TRANSIT': 'bg-purple-500',
            'LIVRE': 'bg-green-500'
        };
        return colors[statut] || 'bg-gray-400';
    }

    isManager(): boolean {
        return this.authService.hasRole(Role.MANAGER);
    }

    canUpdateStatus(): boolean {
        return this.authService.hasRole(Role.DRIVER) || this.authService.hasRole(Role.MANAGER);
    }

    // ==================== ZONE ASSIGNMENT ====================

    openZoneModal(): void {
        this.showZoneModal = true;
        this.selectedZoneId = this.parcel?.zoneId || '';
        this.loadZones();
    }

    closeZoneModal(): void {
        this.showZoneModal = false;
    }

    loadZones(): void {
        this.isLoadingZones = true;
        this.zoneService.getAll()
            .pipe(takeUntil(this.destroy$))
            .subscribe({
                next: (zones) => {
                    this.zones = zones;
                    this.isLoadingZones = false;
                },
                error: (error) => {
                    console.error('Error loading zones:', error);
                    this.isLoadingZones = false;
                }
            });
    }

    assignZone(): void {
        if (!this.parcel?.id || !this.selectedZoneId) return;

        // Check if current livreur belongs to the new zone
        if (this.parcel.livreurId) {
            const selectedZone = this.zones.find(z => z.id === this.selectedZoneId);
            if (this.parcel.livreurZoneId && this.parcel.livreurZoneId !== this.selectedZoneId) {
                const confirm = window.confirm(
                    `⚠️ Attention: Le livreur actuel (${this.parcel.livreurNom || 'assigné'}) appartient à une autre zone.\n\n` +
                    `Voulez-vous quand même changer la zone vers "${selectedZone?.nom || 'nouvelle zone'}"?\n\n` +
                    `Le livreur sera désassigné de ce colis.`
                );
                if (!confirm) return;

                // Désassigner le livreur car zone incompatible
                this.assignZoneWithData({ zoneId: this.selectedZoneId, livreurId: null });
                return;
            }
        }

        this.assignZoneWithData({ zoneId: this.selectedZoneId });
    }

    private assignZoneWithData(data: any): void {
        this.isAssigningZone = true;
        const updateData = {
            id: this.parcel.id,
            ...data
        };

        this.parcelService.updateParcel(this.parcel.id, updateData)
            .pipe(takeUntil(this.destroy$))
            .subscribe({
                next: () => {
                    const zoneName = this.zones.find(z => z.id === this.selectedZoneId)?.nom;
                    this.notificationService.success(`Zone "${zoneName}" assignée avec succès`);
                    this.closeZoneModal();
                    this.loadParcel(this.parcel.id);
                },
                error: (error) => {
                    console.error('Error assigning zone:', error);
                    this.notificationService.error('Erreur lors de l\'assignation de la zone');
                    this.isAssigningZone = false;
                }
            });
    }

    // ==================== LIVREUR ASSIGNMENT ====================

    openLivreurModal(): void {
        this.showLivreurModal = true;
        this.selectedLivreurId = this.parcel?.livreurId || '';
        this.selectedLivreur = null;
        this.loadLivreursForCurrentZone();
    }

    closeLivreurModal(): void {
        this.showLivreurModal = false;
    }

    loadLivreursForCurrentZone(): void {
        if (!this.parcel?.zoneId) {
            this.livreurs = [];
            return;
        }

        this.isLoadingLivreurs = true;
        this.livreurService.getByZone(this.parcel.zoneId)
            .pipe(takeUntil(this.destroy$))
            .subscribe({
                next: (livreurs) => {
                    this.livreurs = livreurs;
                    this.isLoadingLivreurs = false;
                },
                error: (error) => {
                    console.error('Error loading livreurs:', error);
                    this.isLoadingLivreurs = false;
                }
            });
    }

    onLivreurChange(): void {
        this.selectedLivreur = this.livreurs.find(l => l.id === this.selectedLivreurId) || null;
    }

    assignLivreur(): void {
        if (!this.parcel?.id || !this.selectedLivreurId) return;

        const livreur = this.livreurs.find(l => l.id === this.selectedLivreurId);

        // Check if livreur's zone matches parcel's zone
        if (livreur && livreur.zoneId && this.parcel.zoneId && livreur.zoneId !== this.parcel.zoneId) {
            const confirm = window.confirm(
                `⚠️ Attention: Le livreur "${livreur.nom} ${livreur.prenom}" appartient à une zone différente.\n\n` +
                `Zone du livreur: ${livreur.zoneNom || 'Non définie'}\n` +
                `Zone du colis: ${this.parcel.zoneNom || 'Non définie'}\n\n` +
                `Voulez-vous mettre à jour la zone du colis pour correspondre à celle du livreur?`
            );
            if (confirm) {
                // Update both zone and livreur
                this.assignLivreurWithData({
                    livreurId: this.selectedLivreurId,
                    zoneId: livreur.zoneId,
                    statut: 'EN_COURS'
                });
            }
            return;
        }

        this.assignLivreurWithData({ livreurId: this.selectedLivreurId, statut: 'EN_COURS' });
    }

    private assignLivreurWithData(data: any): void {
        this.isAssigningLivreur = true;
        const updateData = {
            id: this.parcel.id,
            ...data
        };

        this.parcelService.updateParcel(this.parcel.id, updateData)
            .pipe(takeUntil(this.destroy$))
            .subscribe({
                next: () => {
                    const livreur = this.livreurs.find(l => l.id === this.selectedLivreurId);
                    const livreurName = livreur ? `${livreur.nom} ${livreur.prenom}` : 'Livreur';
                    this.notificationService.success(`${livreurName} assigné avec succès`);
                    this.closeLivreurModal();
                    this.loadParcel(this.parcel.id);
                },
                error: (error) => {
                    console.error('Error assigning livreur:', error);
                    this.notificationService.error('Erreur lors de l\'assignation du livreur');
                    this.isAssigningLivreur = false;
                }
            });
    }

    // ==================== STATUS UPDATE ====================

    updateStatus(status: string): void {
        if (!this.parcel?.id) return;

        // Check if zone and livreur are assigned
        if (!this.parcel.zoneId && !this.parcel.livreurId) {
            this.notificationService.error('Veuillez d\'abord assigner une zone et un livreur avant de changer le statut.');
            return;
        }

        if (!this.parcel.zoneId) {
            this.notificationService.error('Veuillez d\'abord assigner une zone avant de changer le statut.');
            return;
        }

        if (!this.parcel.livreurId) {
            this.notificationService.error('Veuillez d\'abord assigner un livreur avant de changer le statut.');
            return;
        }

        const updateData = {
            id: this.parcel.id,
            statut: status
        };

        this.parcelService.updateParcel(this.parcel.id, updateData)
            .pipe(takeUntil(this.destroy$))
            .subscribe({
                next: () => {
                    this.notificationService.success('Statut mis à jour');
                    this.loadParcel(this.parcel.id);
                },
                error: (error) => {
                    console.error('Error updating status:', error);
                    this.notificationService.error('Erreur lors de la mise à jour');
                }
            });
    }

    getStatusBadgeClass(status: string): string {
        const classes: { [key: string]: string } = {
            'CREE': 'bg-blue-100 text-blue-700',
            'EN_STOCK': 'bg-yellow-100 text-yellow-700',
            'COLLECTE': 'bg-indigo-100 text-indigo-700',
            'EN_TRANSIT': 'bg-purple-100 text-purple-700',
            'LIVRE': 'bg-green-100 text-green-700'
        };
        return classes[status] || 'bg-gray-100 text-gray-600';
    }

    getStatusLabel(status: string): string {
        const labels: { [key: string]: string } = {
            'CREE': 'Créé',
            'EN_STOCK': 'En stock',
            'COLLECTE': 'Collecté',
            'EN_TRANSIT': 'En transit',
            'LIVRE': 'Livré'
        };
        return labels[status] || status;
    }

    ngOnDestroy(): void {
        this.destroy$.next();
        this.destroy$.complete();
    }
}
