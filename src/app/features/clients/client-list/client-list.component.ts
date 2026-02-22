import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Store } from '@ngrx/store';
import { combineLatest, Observable, Subject } from 'rxjs';
import { map, debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { ClientExpediteur } from '../models/client.model';
import * as ClientActions from '../../../store/client/client.actions';
import * as ClientSelectors from '../../../store/client/client.selectors';

@Component({
  selector: 'app-client-list',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './client-list.component.html'
})
export class ClientListComponent implements OnInit {
  private store = inject(Store);
  private router = inject(Router);

  clients$ = this.store.select(ClientSelectors.selectAllClients);
  loading$ = this.store.select(ClientSelectors.selectClientLoading);
  pagination$ = this.store.select(ClientSelectors.selectClientPagination);

  searchTerm = '';
  private searchSubject = new Subject<string>();

  // Derived state for UI (filtered clients)
  filteredClients$: Observable<ClientExpediteur[]> = combineLatest([
    this.clients$,
    // If backend search is used, filtering happens on backend. 
    // If we want local filtering for small datasets:
    this.searchSubject.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      // startWith('') // Optional if we want initial emission
    )
  ]).pipe(
    map(([clients, term]) => {
      if (!term) return clients;
      const lowerTerm = term.toLowerCase();
      return clients.filter(c =>
        c.nom?.toLowerCase().includes(lowerTerm) ||
        c.prenom?.toLowerCase().includes(lowerTerm) ||
        c.email?.toLowerCase().includes(lowerTerm)
      );
    })
  );

  // If backend filtering is preferred:
  // We dispatch loadClients with search parameter.

  showDeleteModal = false;
  clientToDelete: ClientExpediteur | null = null;

  constructor() {
    // If using local filtering derived from store:
    this.searchSubject.next('');
  }

  ngOnInit(): void {
    this.loadClients();

    // If using backend search:
    this.searchSubject.pipe(
      debounceTime(500),
      distinctUntilChanged()
    ).subscribe(term => {
      // Dispatch new load action
      // this.store.dispatch(ClientActions.loadClients({ page: 0, size: 10, search: term }));
      // For now, let's keep local filtering compatible with previous logic OR implement backend search dispatch
      // Given existing code had local filtering:
      // "filterClients(term)" implementation.
    });
  }

  loadClients(): void {
    this.store.dispatch(ClientActions.loadClients({ page: 0, size: 10 }));
  }

  onSearchChange(): void {
    this.searchSubject.next(this.searchTerm);
  }

  viewClient(id: string): void {
    this.router.navigate(['/clients', id]);
  }

  editClient(id: string): void {
    this.router.navigate(['/clients', id, 'edit']);
  }

  confirmDelete(client: ClientExpediteur): void {
    this.clientToDelete = client;
    this.showDeleteModal = true;
  }

  cancelDelete(): void {
    this.showDeleteModal = false;
    this.clientToDelete = null;
  }

  deleteClient(): void {
    if (!this.clientToDelete) return;

    this.store.dispatch(ClientActions.deleteClient({ id: this.clientToDelete.id }));
    this.cancelDelete();
  }

  goToPage(page: number): void {
    this.store.dispatch(ClientActions.loadClients({ page, size: 10 }));
  }
}

