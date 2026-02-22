import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router, ActivatedRoute } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { ZoneService } from '../services/zone.service';
import { ZoneDetailed } from '../models/zone.model';

@Component({
    selector: 'app-zone-detail',
    standalone: true,
    imports: [CommonModule, RouterModule],
    templateUrl: './zone-detail.component.html'
})
export class ZoneDetailComponent implements OnInit, OnDestroy {
    zone: ZoneDetailed | null = null;
    isLoading = true;
    private destroy$ = new Subject<void>();

    constructor(
        private zoneService: ZoneService,
        private router: Router,
        private route: ActivatedRoute
    ) { }

    ngOnInit(): void {
        const zoneId = this.route.snapshot.paramMap.get('id');
        if (zoneId) {
            this.loadZone(zoneId);
        } else {
            this.router.navigate(['/zones']);
        }
    }

    loadZone(id: string): void {
        this.isLoading = true;
        this.zoneService.getByIdWithDetails(id)
            .pipe(takeUntil(this.destroy$))
            .subscribe({
                next: (zone) => {
                    this.zone = zone;
                    this.isLoading = false;
                },
                error: (error) => {
                    console.error('Error loading zone:', error);
                    this.isLoading = false;
                    this.router.navigate(['/zones']);
                }
            });
    }

    editZone(): void {
        if (this.zone) {
            this.router.navigate(['/zones/edit', this.zone.id]);
        }
    }

    goBack(): void {
        this.router.navigate(['/zones']);
    }

    ngOnDestroy(): void {
        this.destroy$.next();
        this.destroy$.complete();
    }
}
