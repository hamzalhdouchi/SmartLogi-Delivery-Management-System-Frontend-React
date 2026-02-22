import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router, ActivatedRoute } from '@angular/router';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Subject, takeUntil } from 'rxjs';
import { ProductService } from '../services/product.service';
import { Product } from '../models/product.model';

@Component({
    selector: 'app-product-form',
    standalone: true,
    imports: [CommonModule, RouterModule, ReactiveFormsModule],
    templateUrl: './product-form.component.html'
})
export class ProductFormComponent implements OnInit, OnDestroy {
    productForm!: FormGroup;
    isEditMode = false;
    productId: string | null = null;
    isLoading = false;
    isSaving = false;
    private destroy$ = new Subject<void>();

    constructor(
        private fb: FormBuilder,
        private productService: ProductService,
        private router: Router,
        private route: ActivatedRoute
    ) { }

    ngOnInit(): void {
        this.initForm();
        this.productId = this.route.snapshot.paramMap.get('id');

        if (this.productId) {
            this.isEditMode = true;
            this.loadProduct(this.productId);
        }
    }

    private initForm(): void {
        this.productForm = this.fb.group({
            nom: ['', [Validators.required, Validators.maxLength(100)]],
            categorie: ['', [Validators.required, Validators.maxLength(100)]],
            poids: [null, [Validators.required, Validators.min(0.01)]],
            prix: [null, [Validators.required, Validators.min(0.01)]]
        });
    }

    private loadProduct(id: string): void {
        this.isLoading = true;
        this.productService.getById(id)
            .pipe(takeUntil(this.destroy$))
            .subscribe({
                next: (product) => {
                    this.productForm.patchValue({
                        nom: product.nom,
                        categorie: product.categorie,
                        poids: product.poids,
                        prix: product.prix
                    });
                    this.isLoading = false;
                },
                error: (error) => {
                    console.error('Error loading product:', error);
                    this.isLoading = false;
                    this.router.navigate(['/products']);
                }
            });
    }

    onSubmit(): void {
        if (this.productForm.invalid) {
            this.productForm.markAllAsTouched();
            return;
        }

        this.isSaving = true;
        const formData = this.productForm.value;

        if (this.isEditMode && this.productId) {
            const updateData = { id: this.productId, ...formData };
            this.productService.update(this.productId, updateData)
                .pipe(takeUntil(this.destroy$))
                .subscribe({
                    next: () => {
                        this.router.navigate(['/products']);
                    },
                    error: (error) => {
                        console.error('Error updating product:', error);
                        this.isSaving = false;
                        alert('Erreur lors de la mise à jour du produit');
                    }
                });
        } else {
            this.productService.create(formData)
                .pipe(takeUntil(this.destroy$))
                .subscribe({
                    next: () => {
                        this.router.navigate(['/products']);
                    },
                    error: (error) => {
                        console.error('Error creating product:', error);
                        this.isSaving = false;
                        alert('Erreur lors de la création du produit');
                    }
                });
        }
    }

    cancel(): void {
        this.router.navigate(['/products']);
    }

    // Form helpers
    get f() { return this.productForm.controls; }

    ngOnDestroy(): void {
        this.destroy$.next();
        this.destroy$.complete();
    }
}
