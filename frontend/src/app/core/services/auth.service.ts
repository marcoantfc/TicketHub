import {
    Injectable,
    inject,
    signal,
    computed,
} from '@angular/core';

import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';

import {
    Observable,
    tap,
} from 'rxjs';

import { environment } from '../../../environments/environment';

import {
    LoginRequest,
    LoginResponse,
    AuthProfile,
    UserRole,
} from '../models/auth.model';

@Injectable({
    providedIn: 'root',
})
export class AuthService {

    private readonly http = inject(HttpClient);
    private readonly router = inject(Router);

    private readonly storageKey = 'tickethub_session';

    private readonly session = signal<LoginResponse | null>(
        this.restoreSession(),
    );

    readonly user = computed(
        () => this.session()?.user ?? null,
    );

    readonly tenant = computed(
        () => this.session()?.tenant ?? null,
    );

    readonly token = computed(
        () => this.session()?.access_token ?? null,
    );

    readonly isAuthenticated = computed(
        () => !!this.token(),
    );

    // Iniciar sesión
    login(credentials: LoginRequest): Observable<LoginResponse> {

        return this.http.post<LoginResponse>(
            `${environment.apiUrl}/auth/login`,
            credentials,
        ).pipe(

            tap(response => {

                this.session.set(response);

                sessionStorage.setItem(
                    this.storageKey,
                    JSON.stringify(response),
                );

            }),

        );

    }

    // Obtener perfil desde la API
    getProfile(): Observable<AuthProfile> {

        return this.http.get<AuthProfile>(
            `${environment.apiUrl}/auth/me`,
        ).pipe(

            tap(profile => {

                const current = this.session();

                if (current) {

                    const updated: LoginResponse = {
                        ...current,
                        user: {
                            id: profile.id,
                            name: profile.name,
                            email: profile.email,
                            role: profile.role,
                        },
                    };

                    this.session.set(updated);

                    sessionStorage.setItem(
                        this.storageKey,
                        JSON.stringify(updated),
                    );

                }

            }),

        );

    }

    // Verificar roles
    hasRole(...roles: UserRole[]): boolean {

        const currentUser = this.user();

        return !!currentUser &&
            roles.includes(currentUser.role);

    }

    // Limpiar sesión
    clearSession(): void {

        this.session.set(null);

        sessionStorage.removeItem(this.storageKey);

    }

    // Cerrar sesión
    logout(): void {

        this.clearSession();

        void this.router.navigate(['/login']);

    }

    // Restaurar sesión al recargar la página
    private restoreSession(): LoginResponse | null {

        try {

            const stored = sessionStorage.getItem(
                this.storageKey,
            );

            return stored
                ? JSON.parse(stored) as LoginResponse
                : null;

        } catch {

            return null;

        }

    }

}