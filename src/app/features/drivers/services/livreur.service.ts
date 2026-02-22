import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../../../environments/environment';
import { Livreur, LivreurDetailed, LivreurUpdate, LivreurPage } from '../models/livreur.model';

interface ApiResponse<T> {
    success: boolean;
    message: string;
    data: T;
}

@Injectable({
    providedIn: 'root'
})
export class LivreurService {
    private readonly apiUrl = `${environment.apiUrl}/livreurs`;

    constructor(private http: HttpClient) { }

    /**
     * Get a livreur by ID (basic info)
     */
    getById(id: string): Observable<Livreur> {
        return this.http.get<ApiResponse<Livreur>>(`${this.apiUrl}/${id}`).pipe(
            map(response => response.data)
        );
    }

    /**
     * Get a livreur with stats (advanced info)
     */
    getByIdWithStats(id: string): Observable<Livreur> {
        return this.http.get<ApiResponse<Livreur>>(`${this.apiUrl}/${id}/advanced`).pipe(
            map(response => response.data)
        );
    }

    /**
     * Get a livreur with assigned parcels (detailed info)
     */
    getByIdWithColis(id: string): Observable<LivreurDetailed> {
        return this.http.get<ApiResponse<LivreurDetailed>>(`${this.apiUrl}/${id}/detailed`).pipe(
            map(response => response.data)
        );
    }

    /**
     * Get all livreurs paginated
     */
    getAllPaginated(page: number = 0, size: number = 10, sort?: string): Observable<LivreurPage> {
        let params = new HttpParams()
            .set('page', page.toString())
            .set('size', size.toString());

        if (sort) {
            params = params.set('sort', sort);
        }

        return this.http.get<ApiResponse<LivreurPage>>(`${this.apiUrl}/paginated`, { params }).pipe(
            map(response => response.data)
        );
    }

    /**
     * Get livreurs by zone
     */
    getByZone(zoneId: string): Observable<Livreur[]> {
        return this.http.get<ApiResponse<Livreur[]>>(`${this.apiUrl}/zone/${zoneId}`).pipe(
            map(response => response.data)
        );
    }

    /**
     * Create a new livreur
     */
    create(livreur: any): Observable<Livreur> {
        return this.http.post<ApiResponse<Livreur>>(this.apiUrl, livreur).pipe(
            map(response => response.data)
        );
    }

    /**
     * Update a livreur
     */
    update(id: string, livreur: LivreurUpdate): Observable<Livreur> {
        return this.http.put<ApiResponse<Livreur>>(`${this.apiUrl}/${id}`, livreur).pipe(
            map(response => response.data)
        );
    }

    /**
     * Delete a livreur
     */
    delete(id: string): Observable<void> {
        return this.http.delete<ApiResponse<void>>(`${this.apiUrl}/${id}`).pipe(
            map(() => undefined)
        );
    }
}
