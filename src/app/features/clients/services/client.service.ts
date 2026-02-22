import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { environment } from '../../../../environments/environment';
import { ClientExpediteur, ClientExpediteurUpdate } from '../models/client.model';

interface ApiResponse<T> {
    success: boolean;
    message: string;
    data: T;
}

@Injectable({
    providedIn: 'root'
})
export class ClientService {
    private readonly apiUrl = `${environment.apiUrl}/clients-expediteurs`;

    constructor(private http: HttpClient) { }

    getAll(page: number = 0, size: number = 10): Observable<any> {
        const params = new HttpParams()
            .set('page', page.toString())
            .set('size', size.toString());

        return this.http.get<any>(this.apiUrl, { params }).pipe(
            map(response => response.data || response),
            catchError(this.handleError)
        );
    }

    getById(id: string): Observable<ClientExpediteur> {
        return this.http.get<any>(`${this.apiUrl}/${id}/getClient`).pipe(
            map(response => response.data || response),
            catchError(this.handleError)
        );
    }

    searchByKeyword(keyword: string): Observable<ClientExpediteur> {
        return this.http.get<any>(`${this.apiUrl}/search-keyword`, {
            params: { keyword }
        }).pipe(
            map(response => response.data || response),
            catchError(this.handleError)
        );
    }

    /**
     * Create client
     */
    create(client: any): Observable<ClientExpediteur> {
        return this.http.post<ApiResponse<ClientExpediteur>>(this.apiUrl, client).pipe(
            map(response => response.data),
            catchError(this.handleError) // Added catchError for consistency
        );
    }

    // Update client
    update(id: string, client: ClientExpediteurUpdate): Observable<ClientExpediteur> {
        return this.http.put<any>(`${this.apiUrl}/${id}/update`, client).pipe(
            map(response => response.data || response),
            catchError(this.handleError)
        );
    }

    // Delete client
    delete(id: string): Observable<void> {
        return this.http.delete<any>(`${this.apiUrl}/${id}`).pipe(
            catchError(this.handleError)
        );
    }

    private handleError(error: any): Observable<never> {
        console.error('ClientService Error:', error);
        return throwError(() => error);
    }
}
