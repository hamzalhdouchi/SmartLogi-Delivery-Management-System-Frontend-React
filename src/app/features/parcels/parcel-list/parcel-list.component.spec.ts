import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ParcelListComponent } from './parcel-list.component';
import { provideMockStore, MockStore } from '@ngrx/store/testing';
import { ActivatedRoute } from '@angular/router';
import { of } from 'rxjs';
import { loadParcels } from '../../../store/parcel/parcel.actions';
import { selectAllParcels, selectParcelLoading, selectParcelPagination } from '../../../store/parcel/parcel.selectors';
import { AuthService } from '../../../core/services/auth.service';
import { vi } from 'vitest';

describe('ParcelListComponent', () => {
    let component: ParcelListComponent;
    let fixture: ComponentFixture<ParcelListComponent>;
    let store: MockStore;
    const initialState = { parcels: { ids: [], entities: {}, loading: false, pagination: { page: 0 } } };

    const authServiceMock = {
        hasRole: () => false,
        currentUser$: of(null)
    };

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [ParcelListComponent],
            providers: [
                provideMockStore({ initialState }),
                {
                    provide: ActivatedRoute,
                    useValue: { snapshot: { queryParams: {} } }
                },
                { provide: AuthService, useValue: authServiceMock }
            ]
        }).compileComponents();

        store = TestBed.inject(MockStore);
        store.overrideSelector(selectAllParcels, []);
        store.overrideSelector(selectParcelLoading, false);
        store.overrideSelector(selectParcelPagination, { page: 0, size: 10, totalElements: 0, totalPages: 0 });

        fixture = TestBed.createComponent(ParcelListComponent);
        component = fixture.componentInstance;

    });

    it('should create', () => {
        fixture.detectChanges();
        expect(component).toBeTruthy();
    });

    it('should dispatch loadParcels on init', () => {
        const dispatchSpy = vi.spyOn(store, 'dispatch');
        fixture.detectChanges();
        expect(dispatchSpy).toHaveBeenCalledWith(loadParcels({
            page: 0,
            size: 10,
            filters: { status: '', priority: '', search: '' }
        }));
    });
});
