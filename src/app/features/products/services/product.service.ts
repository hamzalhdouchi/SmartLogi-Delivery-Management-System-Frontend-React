import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../../../environments/environment';
import { Product, ProductCreate, ProductUpdate } from '../models/product.model';

interface ApiResponse<T> {
    success: boolean;
    message: string;
    data: T;
    timestamp?: string;
}

@Injectable({
    providedIn: 'root'
})
export class ProductService {
    private readonly apiUrl = `${environment.apiUrl}/produits`;

    constructor(private http: HttpClient) { }

    getAll(): Observable<Product[]> {
        return this.http.get<ApiResponse<Product[]>>(this.apiUrl).pipe(
            map(response => response.data)
        );
    }

    getById(id: string): Observable<Product> {
        return this.http.get<ApiResponse<Product>>(`${this.apiUrl}/${id}`).pipe(
            map(response => response.data)
        );
    }

    create(product: ProductCreate): Observable<Product> {
        return this.http.post<ApiResponse<Product>>(this.apiUrl, product).pipe(
            map(response => response.data)
        );
    }

    update(id: string, product: ProductUpdate): Observable<Product> {
        return this.http.put<ApiResponse<Product>>(`${this.apiUrl}/${id}`, product).pipe(
            map(response => response.data)
        );
    }

    delete(id: string): Observable<void> {
        return this.http.delete<ApiResponse<void>>(`${this.apiUrl}/${id}`).pipe(
            map(() => undefined)
        );
    }


    searchByKeyword(keyword: string): Observable<Product[]> {
        return this.http.get<ApiResponse<Product[]>>(`${this.apiUrl}/search/keyword`, {
            params: { keyword }
        }).pipe(
            map(response => response.data)
        );
    }
}
