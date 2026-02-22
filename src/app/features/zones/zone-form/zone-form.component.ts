import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router, ActivatedRoute } from '@angular/router';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Subject, takeUntil } from 'rxjs';
import { ZoneService } from '../services/zone.service';

@Component({
    selector: 'app-zone-form',
    standalone: true,
    imports: [CommonModule, RouterModule, ReactiveFormsModule],
    templateUrl: './zone-form.component.html'
})
export class ZoneFormComponent implements OnInit, OnDestroy {
    zoneForm!: FormGroup;
    isEditMode = false;
    zoneId: string | null = null;
    isLoading = false;
    isSaving = false;
    private destroy$ = new Subject<void>();

    constructor(
        private fb: FormBuilder,
        private zoneService: ZoneService,
        private router: Router,
        private route: ActivatedRoute
    ) { }

    ngOnInit(): void {
        this.initForm();
        this.zoneId = this.route.snapshot.paramMap.get('id');

        if (this.zoneId) {
            this.isEditMode = true;
            this.loadZone(this.zoneId);
        }
    }

    private initForm(): void {
        this.zoneForm = this.fb.group({
            nom: ['', [Validators.required, Validators.maxLength(100)]],
            codePostal: ['', [Validators.required, Validators.maxLength(10)]]
        });
    }

    private loadZone(id: string): void {
        this.isLoading = true;
        this.zoneService.getById(id)
            .pipe(takeUntil(this.destroy$))
            .subscribe({
                next: (zone) => {
                    this.zoneForm.patchValue({
                        nom: zone.nom,
                        codePostal: zone.codePostal
                    });
                    this.isLoading = false;
                },
                error: (error) => {
                    console.error('Error loading zone:', error);
                    this.isLoading = false;
                    this.router.navigate(['/zones']);
                }
            });
    }

    onSubmit(): void {
        if (this.zoneForm.invalid) {
            this.zoneForm.markAllAsTouched();
            return;
        }

        this.isSaving = true;
        const formData = this.zoneForm.value;

        if (this.isEditMode && this.zoneId) {
            const updateData = { id: this.zoneId, ...formData };
            this.zoneService.update(this.zoneId, updateData)
                .pipe(takeUntil(this.destroy$))
                .subscribe({
                    next: () => {
                        this.router.navigate(['/zones']);
                    },
                    error: (error) => {
                        console.error('Error updating zone:', error);
                        this.isSaving = false;
                        alert(error.error?.message || 'Erreur lors de la mise à jour');
                    }
                });
        } else {
            this.zoneService.create(formData)
                .pipe(takeUntil(this.destroy$))
                .subscribe({
                    next: () => {
                        this.router.navigate(['/zones']);
                    },
                    error: (error) => {
                        console.error('Error creating zone:', error);
                        this.isSaving = false;
                        alert(error.error?.message || 'Erreur lors de la création');
                    }
                });
        }
    }

    cancel(): void {
        this.router.navigate(['/zones']);
    }

    get f() { return this.zoneForm.controls; }

    ngOnDestroy(): void {
        this.destroy$.next();
        this.destroy$.complete();
    }
}
