import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { AppConstants } from '../../shared/constants/app.constants';
import { ApiError } from '../../core/domain/models/api-error.model';

@Injectable({
    providedIn: 'root'
})
export class HttpService {

    private http = inject(HttpClient);

    public request<T, B = unknown>(
        method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH',
        endpoint: string,
        options?: {
            body?: B;
            params?: Record<string, string | number | boolean>;
            headers?: { [header: string]: string | string[] };
        }
    ): Observable<T> {

        const httpParams = new HttpParams({
            fromObject: {
                ...(options?.params ?? {})
            }
        });

        // Usamos AppConstants para mantener la regla de no dejar rutas quemadas
        return this.http.request<T>(method, `${AppConstants.API.API_BASE_URL}${endpoint}`, {
            body: options?.body,
            params: httpParams,
            headers: options?.headers
        }).pipe(
            catchError((error: HttpErrorResponse) => {
                let errorMessage = error.error?.message;

                // ASP.NET Core ValidationProblemDetails support
                if (!errorMessage && error.error?.errors) {
                    errorMessage = Object.values(error.error.errors).flat().join(' - ');
                } else if (!errorMessage && error.error?.title) {
                    errorMessage = error.error.title;
                }

                const apiError: ApiError = {
                    status: error.status,
                    message: errorMessage || 'Error desconocido',
                    url: error.url ?? endpoint,
                    error: error.error
                };

                return throwError(() => apiError);
            })
        );
    }
}
