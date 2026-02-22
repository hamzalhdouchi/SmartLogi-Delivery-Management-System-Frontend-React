import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, FormArray, Validators } from '@angular/forms';
import { Store } from '@ngrx/store';
import { createParcel } from '../../../store/parcel/parcel.actions';
import { CustomValidators } from '../../../shared/validators/custom.validators';
import { ProductService } from '../services/product.service';
import { DestinataireService } from '../services/destinataire.service';
import { NotificationService } from '../../../core/services/notification.service';
import { AuthService } from '../../../core/services/auth.service';
import { Product } from '../models/product.model';
import { Destinataire } from '../models/destinataire.model';
import { User } from '../../../core/models/user.model';

@Component({
    selector: 'app-parcel-form',
    standalone: true,
    imports: [CommonModule, RouterModule, FormsModule, ReactiveFormsModule],
    templateUrl: './parcel-form.component.html'
})
export class ParcelFormComponent implements OnInit {
    parcelForm!: FormGroup;
    isLoading = false;
    isLoadingData = false;
    priorityOptions = ["BASSE", "NORMALE", "HAUTE", "URGENTE"];

    products: Product[] = [];
    destinataires: Destinataire[] = [];
    currentUser: User | null = null;

    private store = inject(Store);
    private fb = inject(FormBuilder);
    private productService = inject(ProductService);
    private destinataireService = inject(DestinataireService);
    private router = inject(Router);
    private notificationService = inject(NotificationService);
    public authService = inject(AuthService);

    constructor() { }

    ngOnInit(): void {
        this.authService.currentUser$.subscribe(user => {
            this.currentUser = user;
        });
        this.initForm();
        this.loadDropdownData();
    }

    private initForm(): void {
        this.parcelForm = this.fb.group({
            description: ['', [Validators.required, CustomValidators.minWords(2)]],
            poids: [1, [Validators.required, Validators.min(0.1)]],
            priorite: ['NORMALE'],
            villeDestination: ['', [Validators.required, CustomValidators.noSpecialCharacters()]],
            destinataireId: ['', [Validators.required]],
            livreurId: [''],
            zoneId: [''],
            produits: this.fb.array([])
        });

        this.addProduct();
    }

    private loadDropdownData(): void {
        this.isLoadingData = true;

        this.productService.getAll().subscribe({
            next: (products) => {
                this.products = products;
            },
            error: (error) => {
                console.error('Error loading products:', error);
                this.notificationService.error('Erreur lors du chargement des produits');
            }
        });

        // Load destinataires
        this.destinataireService.getAll().subscribe({
            next: (response) => {
                this.destinataires = response.content || [];
                this.isLoadingData = false;
            },
            error: (error) => {
                console.error('Error loading destinataires:', error);
                this.notificationService.error('Erreur lors du chargement des destinataires');
                this.isLoadingData = false;
            }
        });
    }

    get produits(): FormArray {
        return this.parcelForm.get('produits') as FormArray;
    }

    addProduct(): void {
        const productGroup = this.fb.group({
            produitId: ['', [Validators.required]],
            quantite: [1, [Validators.required, Validators.min(1)]],
            prix: [0]
        });
        this.produits.push(productGroup);
    }

    removeProduct(index: number): void {
        if (this.produits.length > 1) {
            this.produits.removeAt(index);
        }
    }

    onProductSelect(index: number): void {
        const productGroup = this.produits.at(index);
        const selectedProductId = productGroup.get('produitId')?.value;
        const selectedProduct = this.products.find(p => p.id === selectedProductId);

        if (selectedProduct) {
            productGroup.patchValue({
                prix: selectedProduct.prix
            });
        }
    }

    onSubmit(): void {
        if (this.parcelForm.invalid) {
            this.parcelForm.markAllAsTouched();
            return;
        }

        const formValue = this.parcelForm.value;
        const parcelData = {
            description: formValue.description,
            poids: formValue.poids,
            statut: 'CREE',
            priorite: formValue.priorite,
            villeDestination: formValue.villeDestination,
            clientExpediteurId: this.currentUser?.id,
            destinataireId: formValue.destinataireId,
            livreurId: formValue.livreurId || null,
            zoneId: formValue.zoneId || null,
            produits: formValue.produits.filter((p: any) => p.produitId && p.quantite > 0),
        };

        this.store.dispatch(createParcel({ parcel: parcelData as any }));
    }

    getError(field: string): string {
        const control = this.parcelForm.get(field);
        if (control?.hasError('required')) return 'Ce champ est requis';
        if (control?.hasError('min')) return 'Valeur minimale non atteinte';
        if (control?.hasError('maxlength')) return 'Texte trop long';
        if (control?.hasError('minWords')) return `Au moins ${control.getError('minWords').required} mots requis`;
        if (control?.hasError('hasSpecialCharacters')) return 'Caractères spéciaux non autorisés';
        return '';
    }

    isFieldInvalid(field: string): boolean {
        const control = this.parcelForm.get(field);
        return !!(control?.invalid && control?.touched);
    }

    getPriorityLabel(priority: string): string {
        const labels: { [key: string]: string } = {
            LOW: 'Basse',
            NORMAL: 'Normale',
            HIGH: 'Haute',
            URGENT: 'Urgente'
        };
        return labels[priority] || priority;
    }

    getDestinataireDisplayName(dest: Destinataire): string {
        return `${dest.prenom} ${dest.nom} (${dest.email})`;
    }
}
