import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../../../environments/environment';
import { Zone, ZoneCreate, ZoneUpdate, ZoneDetailed } from '../models/zone.model';

interface ApiResponse<T> {
    success: boolean;
    message: string;
    data: T;
}

@Injectable({
    providedIn: 'root'
})
export class ZoneService {
    private readonly apiUrl = `${environment.apiUrl}/zones`;

    constructor(private http: HttpClient) { }

    getAll(): Observable<Zone[]> {
        return this.http.get<ApiResponse<Zone[]>>(this.apiUrl).pipe(
            map(response => response.data)
        );
    }

    getById(id: string): Observable<Zone> {
        return this.http.get<ApiResponse<Zone>>(`${this.apiUrl}/${id}`).pipe(
            map(response => response.data)
        );
    }

    getByIdWithDetails(id: string): Observable<ZoneDetailed> {
        return this.http.get<ApiResponse<ZoneDetailed>>(`${this.apiUrl}/${id}/detailed`).pipe(
            map(response => response.data)
        );
    }

    create(zone: ZoneCreate): Observable<Zone> {
        return this.http.post<ApiResponse<Zone>>(this.apiUrl, zone).pipe(
            map(response => response.data)
        );
    }

    update(id: string, zone: ZoneUpdate): Observable<Zone> {
        return this.http.put<ApiResponse<Zone>>(`${this.apiUrl}/${id}`, zone).pipe(
            map(response => response.data)
        );
    }

    delete(id: string): Observable<void> {
        return this.http.delete<ApiResponse<void>>(`${this.apiUrl}/${id}`).pipe(
            map(() => undefined)
        );
    }

    getByCodePostal(codePostal: string): Observable<Zone> {
        return this.http.get<ApiResponse<Zone>>(`${this.apiUrl}/code-postal/${codePostal}`).pipe(
            map(response => response.data)
        );
    }

    searchByNom(nom: string): Observable<Zone[]> {
        return this.http.get<ApiResponse<Zone[]>>(`${this.apiUrl}/search/nom`, {
            params: { nom }
        }).pipe(
            map(response => response.data)
        );
    }

    searchByKeyword(keyword: string): Observable<Zone[]> {
        return this.http.get<ApiResponse<Zone[]>>(`${this.apiUrl}/search/keyword`, {
            params: { keyword }
        }).pipe(
            map(response => response.data)
        );
    }

    existsByCodePostal(codePostal: string): Observable<boolean> {
        return this.http.get<ApiResponse<boolean>>(`${this.apiUrl}/code-postal/${codePostal}/exists`).pipe(
            map(response => response.data)
        );
    }
}
