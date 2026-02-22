import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { environment } from '../../../../environments/environment';
import { Parcel, ParcelStatus, ParcelStatistics } from '../models/parcel.model';
import { PagedResponse } from '../../../core/models/paged-response.model';
import { AuthService } from '../../../core/services';

@Injectable({
    providedIn: 'root'
})
export class ParcelService {
    private readonly apiUrl = `${environment.apiUrl}/colis`;

    constructor(private http: HttpClient, private authService: AuthService) { }

    getAllParcels(page: number = 0, size: number = 10, filters?: any): Observable<PagedResponse<Parcel>> {
        let params = new HttpParams()
            .set('page', page.toString())
            .set('size', size.toString());

        if (filters) {
            // Map frontend filter names to backend parameter names
            if (filters.status) {
                params = params.set('statut', filters.status);
            }
            if (filters.priority) {
                params = params.set('priorite', filters.priority);
            }
            if (filters.search) {
                params = params.set('search', filters.search);
            }
        }

        return this.http.get<any>(this.apiUrl, { params })
            .pipe(
                map(response => {
                    const data = response.data || response;
                    // If content is missing but we have an array, wrap it (fallback)
                    if (Array.isArray(data)) {
                        return {
                            content: data,
                            number: page,
                            size: size,
                            totalElements: data.length,
                            totalPages: 1
                        };
                    }
                    return data;
                }),
                catchError(this.handleError)
            );
    }

    getParcelById(id: string): Observable<any> {
        return this.http.get<any>(`${this.apiUrl}/${id}/detailed`)
            .pipe(catchError(this.handleError));
    }

    getParcelByTrackingNumber(trackingNumber: string): Observable<Parcel> {
        return this.http.get<Parcel>(`${this.apiUrl}/track/${trackingNumber}`)
            .pipe(catchError(this.handleError));
    }

    createParcel(parcel: any): Observable<any> {
        return this.http.post<any>(`${this.apiUrl}/demande-livraison`, parcel)
            .pipe(catchError(this.handleError));
    }

    updateParcel(id: string, parcel: any): Observable<any> {
        return this.http.put<any>(`${this.apiUrl}/${id}/update`, parcel)
            .pipe(catchError(this.handleError));
    }

    updateStatus(id: number, status: ParcelStatus, comment?: string): Observable<Parcel> {
        return this.http.put<Parcel>(`${this.apiUrl}/${id}/status`, { status, comment })
            .pipe(catchError(this.handleError));

    }

    assignToDriver(id: number, driverId: number): Observable<Parcel> {
        return this.http.post<Parcel>(`${this.apiUrl}/${id}/assign`, { driverId })
            .pipe(catchError(this.handleError));
    }

    getMyParcels(): Observable<Parcel[]> {
        const user = this.authService.getStoredUser();
        if (!user) {
            return throwError(() => new Error('No authenticated user found'));
        }
        const colisId = user.id;
        return this.http.get<any>(`${this.apiUrl}/client-expediteur/${colisId}`)
            .pipe(
                map((response: any) => {
                    // Handle wrapped API response
                    if (response.data && Array.isArray(response.data)) {
                        return response.data;
                    } else if (Array.isArray(response)) {
                        return response;
                    } else if (response.content && Array.isArray(response.content)) {
                        return response.content;
                    }
                    return [];
                }),
                catchError(this.handleError)
            );
    }

    // Get parcels assigned to the logged-in driver (livreur)
    getParcelsByLivreur(): Observable<any[]> {
        const user = this.authService.getStoredUser();
        if (!user) {
            return throwError(() => new Error('No authenticated user found'));
        }
        return this.http.get<any>(`${this.apiUrl}/livreur/${user.id}`)
            .pipe(
                map((response: any) => {
                    if (response.data && Array.isArray(response.data)) {
                        return response.data;
                    } else if (Array.isArray(response)) {
                        return response;
                    } else if (response.content && Array.isArray(response.content)) {
                        return response.content;
                    }
                    return [];
                }),
                catchError(this.handleError)
            );
    }

    // Update parcel status (for driver dashboard)
    updateParcelStatus(colisId: number, newStatus: string): Observable<any> {
        return this.http.put<any>(`${this.apiUrl}/${colisId}/statut`, { statut: newStatus })
            .pipe(catchError(this.handleError));
    }

    // Get parcels where user is the recipient (destinataire)
    getParcelsByDestinataire(destinataireId: string): Observable<any[]> {
        return this.http.get<any>(`${this.apiUrl}/destinataire/${destinataireId}`)
            .pipe(
                map((response: any) => {
                    if (response.data && Array.isArray(response.data)) {
                        return response.data;
                    } else if (Array.isArray(response)) {
                        return response;
                    } else if (response.content && Array.isArray(response.content)) {
                        return response.content;
                    }
                    return [];
                }),
                catchError(this.handleError)
            );
    }

    deleteParcel(id: number): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/${id}`)
            .pipe(catchError(this.handleError));
    }

    getStatistics(): Observable<ParcelStatistics> {
        return this.http.get<ParcelStatistics>(`${environment.apiUrl}/statistics/packages`)
            .pipe(catchError(this.handleError));
    }

    getHistorique(colisId: string): Observable<any[]> {
        return this.http.get<any>(`${environment.apiUrl}/historique-livraison/colis/${colisId}`)
            .pipe(
                map((response: any) => response.data || response),
                catchError(this.handleError)
            );
    }

    private handleError(error: any): Observable<never> {
        console.error('ParcelService Error:', error);
        return throwError(() => error);
    }
}
