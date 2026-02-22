import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../../../environments/environment';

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

    getByZone(zoneId: string): Observable<any[]> {
        return this.http.get<ApiResponse<any[]>>(`${this.apiUrl}/zone/${zoneId}`).pipe(
            map(response => response.data)
        );
    }

    getById(id: string): Observable<any> {
        return this.http.get<ApiResponse<any>>(`${this.apiUrl}/${id}`).pipe(
            map(response => response.data)
        );
    }

    getAll(): Observable<any[]> {
        return this.http.get<ApiResponse<any[]>>(`${this.apiUrl}`).pipe(
            map(response => response.data)
        );
    }
}
