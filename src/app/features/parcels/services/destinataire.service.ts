import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map, catchError, throwError } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { Destinataire } from '../models/destinataire.model';
import { PagedResponse } from '../../../core/models/paged-response.model';

interface ApiResponse<T> {
    success: boolean;
    message: string;
    data: T;
}

@Injectable({
    providedIn: 'root'
})
export class DestinataireService {
    private readonly apiUrl = `${environment.apiUrl}/destinataires`;

    constructor(private http: HttpClient) { }

    getAll(page: number = 0, size: number = 100): Observable<PagedResponse<Destinataire>> {
        const params = new HttpParams()
            .set('page', page.toString())
            .set('size', size.toString());

        return this.http.get<ApiResponse<PagedResponse<Destinataire>>>(this.apiUrl, { params }).pipe(
            map(response => response.data),
            catchError(this.handleError)
        );
    }

    searchByKeyword(keyword: string): Observable<Destinataire> {
        return this.http.get<ApiResponse<Destinataire>>(`${this.apiUrl}/search-keyword`, {
            params: { keyword }
        }).pipe(
            map(response => response.data),
            catchError(this.handleError)
        );
    }

    getById(id: string): Observable<Destinataire> {
        return this.http.get<ApiResponse<Destinataire>>(`${this.apiUrl}/${id}`).pipe(
            map(response => response.data),
            catchError(this.handleError)
        );
    }

    private handleError(error: any): Observable<never> {
        console.error('DestinataireService Error:', error);
        return throwError(() => error);
    }
}
