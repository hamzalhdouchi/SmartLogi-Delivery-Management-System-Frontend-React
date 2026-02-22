import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router, ActivatedRoute } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Subject, takeUntil } from 'rxjs';
import { ClientService } from '../services/client.service';
import { NotificationService } from '../../../core/services/notification.service';

@Component({
    selector: 'app-client-form',
    standalone: true,
    imports: [CommonModule, RouterModule, ReactiveFormsModule],
    templateUrl: './client-form.component.html'
})
export class ClientFormComponent implements OnInit, OnDestroy {
    clientForm!: FormGroup;
    isLoading = false;
    isEditMode = false;
    clientId: string | null = null;
    private destroy$ = new Subject<void>();

    constructor(
        private fb: FormBuilder,
        private clientService: ClientService,
        private router: Router,
        private route: ActivatedRoute,
        private notificationService: NotificationService
    ) { }

    ngOnInit(): void {
        this.initForm();
        this.clientId = this.route.snapshot.paramMap.get('id');

        if (this.clientId) {
            this.isEditMode = true;
            this.loadClient(this.clientId);
        }
    }

    initForm(): void {
        this.clientForm = this.fb.group({
            nom: ['', [Validators.required, Validators.maxLength(100)]],
            prenom: ['', [Validators.required, Validators.maxLength(100)]],
            email: ['', [Validators.required, Validators.email, Validators.maxLength(150)]],
            telephone: ['', [Validators.pattern(/^(\+212|0)[5-7][0-9]{8}$/)]],
            adresse: ['', [Validators.maxLength(255)]]
        });
    }

    loadClient(id: string): void {
        this.isLoading = true;
        this.clientService.getById(id)
            .pipe(takeUntil(this.destroy$))
            .subscribe({
                next: (client) => {
                    this.clientForm.patchValue({
                        nom: client.nom,
                        prenom: client.prenom,
                        email: client.email,
                        telephone: client.telephone,
                        adresse: client.adresse
                    });
                    this.isLoading = false;
                },
                error: (error) => {
                    console.error('Error loading client:', error);
                    this.notificationService.error('Erreur lors du chargement du client');
                    this.isLoading = false;
                }
            });
    }

    onSubmit(): void {
        if (this.clientForm.invalid) {
            this.clientForm.markAllAsTouched();
            return;
        }

        this.isLoading = true;
        const formData = { ...this.clientForm.value, id: this.clientId };

        this.clientService.update(this.clientId!, formData)
            .pipe(takeUntil(this.destroy$))
            .subscribe({
                next: () => {
                    this.notificationService.success('Client mis à jour avec succès');
                    this.router.navigate(['/clients']);
                },
                error: (error) => {
                    console.error('Error updating client:', error);
                    this.notificationService.error('Erreur lors de la mise à jour');
                    this.isLoading = false;
                }
            });
    }

    isFieldInvalid(field: string): boolean {
        const control = this.clientForm.get(field);
        return !!(control?.invalid && control?.touched);
    }

    getError(field: string): string {
        const control = this.clientForm.get(field);
        if (control?.hasError('required')) return 'Ce champ est requis';
        if (control?.hasError('email')) return 'Email invalide';
        if (control?.hasError('maxlength')) return 'Longueur maximale dépassée';
        if (control?.hasError('pattern')) return 'Format invalide';
        return '';
    }

    ngOnDestroy(): void {
        this.destroy$.next();
        this.destroy$.complete();
    }
}
