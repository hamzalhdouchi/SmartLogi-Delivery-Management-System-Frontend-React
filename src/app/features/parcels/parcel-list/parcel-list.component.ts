import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule, AsyncPipe } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Subject, takeUntil } from 'rxjs';
import { Store } from '@ngrx/store';
import { loadParcels } from '../../../store/parcel/parcel.actions';
import { selectAllParcels, selectParcelLoading, selectParcelPagination } from '../../../store/parcel/parcel.selectors';
import { Parcel, ParcelStatus, Priority } from '../models/parcel.model';
import { AuthService } from '../../../core/services/auth.service';
import { Role } from '../../../core/models/role.enum';

@Component({
    selector: 'app-parcel-list',
    standalone: true,
    imports: [CommonModule, RouterModule, FormsModule],
    templateUrl: './parcel-list.component.html'
})
export class ParcelListComponent implements OnInit, OnDestroy {
    private store = inject(Store);
    public authService = inject(AuthService);

    parcels$ = this.store.select(selectAllParcels);
    loading$ = this.store.select(selectParcelLoading);
    pagination$ = this.store.select(selectParcelPagination);

    // UI helpers
    totalElements = 0;
    totalPages = 0;
    pageSize = 10;
    currentPage = 0;

    filters = {
        status: '',
        priority: '',
        search: ''
    };

    statusOptions = Object.values(ParcelStatus);
    priorityOptions = Object.values(Priority);

    private destroy$ = new Subject<void>();

    constructor() { }

    ngOnInit(): void {
        this.loadParcels();

        // Subscribe to pagination to update local state for pager
        this.pagination$.pipe(takeUntil(this.destroy$)).subscribe(page => {
            this.totalElements = page.totalElements;
            this.totalPages = page.totalPages;
            this.currentPage = page.page;
            this.pageSize = page.size;
        });
    }

    loadParcels(): void {
        this.store.dispatch(loadParcels({
            page: this.currentPage,
            size: this.pageSize,
            filters: this.filters
        }));
    }

    applyFilters(): void {
        this.currentPage = 0; // Reset to first page on filter change
        this.loadParcels();
    }

    onPageChange(page: number): void {
        this.currentPage = page;
        this.loadParcels();
    }

    resetFilters(): void {
        this.filters = { status: '', priority: '', search: '' };
        this.currentPage = 0;
        this.loadParcels();
    }

    isManager(): boolean {
        return this.authService.hasRole(Role.MANAGER);
    }

    getStatusBadgeClass(status?: string): string {
        if (!status) return 'bg-gray-100 text-gray-600';
        const classes: { [key: string]: string } = {
            'CREE': 'bg-blue-100 text-blue-700',
            'EN_ATTENTE': 'bg-yellow-100 text-yellow-700',
            'EN_COURS': 'bg-indigo-100 text-indigo-700',
            'EN_TRANSIT': 'bg-purple-100 text-purple-700',
            'LIVRE': 'bg-green-100 text-green-700',
            'ANNULE': 'bg-red-100 text-red-700',
            'RETOURNE': 'bg-gray-100 text-gray-700'
        };
        return classes[status] || 'bg-gray-100 text-gray-600';
    }

    getStatusLabel(status?: string): string {
        if (!status) return '-';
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

    getPriorityBadgeClass(priority?: string): string {
        if (!priority) return 'bg-gray-100 text-gray-600';
        const classes: { [key: string]: string } = {
            'BASSE': 'bg-gray-100 text-gray-600',
            'NORMALE': 'bg-blue-100 text-blue-700',
            'HAUTE': 'bg-red-100 text-red-700'
        };
        return classes[priority] || 'bg-gray-100 text-gray-600';
    }

    get pages(): number[] {
        const pages: number[] = [];
        const startPage = Math.max(0, this.currentPage - 2);
        const endPage = Math.min(this.totalPages - 1, this.currentPage + 2);
        for (let i = startPage; i <= endPage; i++) {
            pages.push(i);
        }
        return pages;
    }

    ngOnDestroy(): void {
        this.destroy$.next();
        this.destroy$.complete();
    }
}
