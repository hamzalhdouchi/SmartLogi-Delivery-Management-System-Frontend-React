import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Subject, takeUntil } from 'rxjs';
import { ProductService } from '../services/product.service';
import { Product } from '../models/product.model';

@Component({
    selector: 'app-product-list',
    standalone: true,
    imports: [CommonModule, RouterModule, FormsModule],
    templateUrl: './product-list.component.html'
})
export class ProductListComponent implements OnInit, OnDestroy {
    products: Product[] = [];
    filteredProducts: Product[] = [];
    categories: string[] = [];
    searchTerm = '';
    selectedCategory = '';
    isLoading = true;
    private destroy$ = new Subject<void>();

    constructor(
        private productService: ProductService,
        private router: Router
    ) { }

    ngOnInit(): void {
        this.loadProducts();
    }

    loadProducts(): void {
        this.isLoading = true;
        this.productService.getAll()
            .pipe(takeUntil(this.destroy$))
            .subscribe({
                next: (products) => {
                    this.products = products;
                    this.filteredProducts = products;
                    this.extractCategories();
                    this.isLoading = false;
                },
                error: (error) => {
                    console.error('Error loading products:', error);
                    this.isLoading = false;
                }
            });
    }

    extractCategories(): void {
        // Extract unique categories from products
        const categoriesSet = new Set(this.products.map(p => p.categorie).filter(c => c));
        this.categories = Array.from(categoriesSet).sort();
    }

    filterProducts(): void {
        this.filteredProducts = this.products.filter(product => {
            const matchesSearch = !this.searchTerm ||
                product.nom.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
                product.categorie.toLowerCase().includes(this.searchTerm.toLowerCase());
            const matchesCategory = !this.selectedCategory ||
                product.categorie === this.selectedCategory;
            return matchesSearch && matchesCategory;
        });
    }

    onSearchChange(): void {
        this.filterProducts();
    }

    onCategoryChange(): void {
        this.filterProducts();
    }

    editProduct(product: Product): void {
        this.router.navigate(['/products/edit', product.id]);
    }

    deleteProduct(product: Product): void {
        if (confirm(`Êtes-vous sûr de vouloir supprimer "${product.nom}" ?`)) {
            this.productService.delete(product.id)
                .pipe(takeUntil(this.destroy$))
                .subscribe({
                    next: () => {
                        this.products = this.products.filter(p => p.id !== product.id);
                        this.filterProducts();
                    },
                    error: (error) => {
                        console.error('Error deleting product:', error);
                        alert('Erreur lors de la suppression du produit');
                    }
                });
        }
    }

    createProduct(): void {
        this.router.navigate(['/products/new']);
    }

    ngOnDestroy(): void {
        this.destroy$.next();
        this.destroy$.complete();
    }
}
