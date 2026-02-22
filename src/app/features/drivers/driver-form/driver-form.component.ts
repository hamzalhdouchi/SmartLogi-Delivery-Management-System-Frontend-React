import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router, ActivatedRoute } from '@angular/router';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Subject, takeUntil } from 'rxjs';
import { LivreurService } from '../services/livreur.service';
import { ZoneService } from '../../zones/services/zone.service';
import { Zone } from '../../zones/models/zone.model';

@Component({
    selector: 'app-driver-form',
    standalone: true,
    imports: [CommonModule, RouterModule, ReactiveFormsModule],
    templateUrl: './driver-form.component.html'
})
export class DriverFormComponent implements OnInit, OnDestroy {
    livreurForm!: FormGroup;
    livreurId: string | null = null;
    zones: Zone[] = [];
    isLoading = false;
    isSaving = false;
    private destroy$ = new Subject<void>();

    constructor(
        private fb: FormBuilder,
        private livreurService: LivreurService,
        private zoneService: ZoneService,
        private router: Router,
        private route: ActivatedRoute
    ) { }

    ngOnInit(): void {
        this.initForm();
        this.loadZones();
        this.livreurId = this.route.snapshot.paramMap.get('id');

        if (this.livreurId) {
            this.loadLivreur(this.livreurId);
        }
    }

    private initForm(): void {
        this.livreurForm = this.fb.group({
            nom: ['', [Validators.required, Validators.maxLength(100)]],
            prenom: ['', [Validators.required, Validators.maxLength(100)]],
            telephone: ['', [Validators.maxLength(20)]],
            vehicule: ['', [Validators.maxLength(50)]],
            zoneId: ['']
        });
    }

    loadZones(): void {
        this.zoneService.getAll()
            .pipe(takeUntil(this.destroy$))
            .subscribe({
                next: (zones) => {
                    this.zones = zones;
                },
                error: (error) => console.error('Error loading zones:', error)
            });
    }

    private loadLivreur(id: string): void {
        this.isLoading = true;
        this.livreurService.getById(id)
            .pipe(takeUntil(this.destroy$))
            .subscribe({
                next: (livreur) => {
                    this.livreurForm.patchValue({
                        nom: livreur.nom,
                        prenom: livreur.prenom,
                        telephone: livreur.telephone,
                        vehicule: livreur.vehicule,
                        zoneId: livreur.zoneId || ''
                    });
                    this.isLoading = false;
                },
                error: (error) => {
                    console.error('Error loading livreur:', error);
                    this.isLoading = false;
                    this.router.navigate(['/drivers']);
                }
            });
    }

    onSubmit(): void {
        if (this.livreurForm.invalid) {
            this.livreurForm.markAllAsTouched();
            return;
        }

        if (!this.livreurId) {
            alert('ID du livreur manquant');
            return;
        }

        this.isSaving = true;
        const formData = {
            id: this.livreurId,
            ...this.livreurForm.value
        };

        this.livreurService.update(this.livreurId, formData)
            .pipe(takeUntil(this.destroy$))
            .subscribe({
                next: () => {
                    this.router.navigate(['/drivers']);
                },
                error: (error) => {
                    console.error('Error updating livreur:', error);
                    this.isSaving = false;
                    alert(error.error?.message || 'Erreur lors de la mise à jour');
                }
            });
    }

    cancel(): void {
        this.router.navigate(['/drivers']);
    }

    get f() { return this.livreurForm.controls; }

    ngOnDestroy(): void {
        this.destroy$.next();
        this.destroy$.complete();
    }
}
