import { inject } from '@angular/core';

import {
    HttpInterceptorFn,
    HttpErrorResponse,
} from '@angular/common/http';

import {
    catchError,
    throwError,
} from 'rxjs';

import { AuthService } from '../services/auth.service';

import { environment } from '../../../environments/environment';

export const authInterceptor: HttpInterceptorFn = (
    request,
    next,
) => {

    const authService = inject(AuthService);

    const isApiRequest = request.url.startsWith(
        `${environment.apiUrl}/`,
    );

    const isLoginRequest = request.url ===
        `${environment.apiUrl}/auth/login`;

    // No enviar tokens a servicios externos
    if (!isApiRequest || isLoginRequest) {

        return next(request);

    }

    const token = authService.token();

    const authenticatedRequest = token

        ? request.clone({

            setHeaders: {
                Authorization: `Bearer ${token}`,
            },

        })

        : request;

    return next(authenticatedRequest).pipe(

        catchError((error: HttpErrorResponse) => {

            if (error.status === 401) {

                authService.logout();

            }

            return throwError(() => error);

        }),

    );

};