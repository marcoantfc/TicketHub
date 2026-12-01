import {
    Injectable,
    inject,
} from '@angular/core';

import {
    HttpClient,
    HttpParams,
} from '@angular/common/http';

import { environment } from '../../../environments/environment';

import type {

    ManagedUser,

    UserFilters,

    PaginatedUsers,

    CreateUser,

    UpdateUser,

    UserStats,

} from '../models/user.model';

@Injectable({
    providedIn: 'root',
})
export class UsersService {

    private readonly http = inject(HttpClient);

    private readonly url =
        `${environment.apiUrl}/users`;

    findAll(filters: UserFilters = {}) {

        let params = new HttpParams();

        Object.entries(filters).forEach(([key, value]) => {

            if (
                value !== undefined &&
                value !== null &&
                value !== ''
            ) {

                params = params.set(
                    key,
                    String(value),
                );

            }

        });

        return this.http.get<PaginatedUsers>(
            this.url,
            { params },
        );

    }

    getStats() {

        return this.http.get<UserStats>(
            `${this.url}/stats`,
        );

    }

    findOne(id: string) {

        return this.http.get<ManagedUser>(
            `${this.url}/${id}`,
        );

    }

    create(data: CreateUser) {

        return this.http.post<ManagedUser>(
            this.url,
            data,
        );

    }

    update(id: string, data: UpdateUser) {

        return this.http.patch<ManagedUser>(
            `${this.url}/${id}`,
            data,
        );

    }

    setStatus(id: string, isActive: boolean) {

        return this.http.patch<ManagedUser>(
            `${this.url}/${id}/status`,
            { isActive },
        );

    }

    resetPassword(id: string, password: string) {

        return this.http.patch<void>(
            `${this.url}/${id}/password`,
            { password },
        );

    }

}