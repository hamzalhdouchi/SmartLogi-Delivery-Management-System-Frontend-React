import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map, catchError, throwError } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { Product } from '../models/product.model';

interface ApiResponse<T> {
    success: boolean;
    message: string;
    data: T;
}

@Injectable({
    providedIn: 'root'
})
export class ProductService {
    private readonly apiUrl = `${environment.apiUrl}/produits`;

    constructor(private http: HttpClient) { }

    getAll(): Observable<Product[]> {
        return this.http.get<ApiResponse<Product[]>>(this.apiUrl).pipe(
            map(response => response.data),
            catchError(this.handleError)
        );
    }

    searchByKeyword(keyword: string): Observable<Product[]> {
        return this.http.get<ApiResponse<Product[]>>(`${this.apiUrl}/search/keyword`, {
            params: { keyword }
        }).pipe(
            map(response => response.data),
            catchError(this.handleError)
        );
    }

    getByCategorie(categorie: string): Observable<Product[]> {
        return this.http.get<ApiResponse<Product[]>>(`${this.apiUrl}/categorie/${categorie}`).pipe(
            map(response => response.data),
            catchError(this.handleError)
        );
    }

    getAllCategories(): Observable<string[]> {
        return this.http.get<ApiResponse<string[]>>(`${this.apiUrl}/categories`).pipe(
            map(response => response.data),
            catchError(this.handleError)
        );
    }

    private handleError(error: any): Observable<never> {
        console.error('ProductService Error:', error);
        return throwError(() => error);
    }
}
