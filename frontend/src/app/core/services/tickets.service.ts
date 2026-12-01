import {
    Injectable,
    inject,
} from '@angular/core';

import {
    HttpClient,
    HttpParams,
} from '@angular/common/http';

import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';

import {
    Ticket,
    TicketFilters,
    PaginatedTickets,
    CreateTicket,
    UpdateTicket,
} from '../models/ticket.model';

@Injectable({
    providedIn: 'root',
})
export class TicketsService {

    private readonly http = inject(HttpClient);

    private readonly url =
        `${environment.apiUrl}/tickets`;

    findAll(
        filters: TicketFilters = {},
    ): Observable<PaginatedTickets> {

        let params = new HttpParams();

        Object.entries(filters).forEach(
            ([key, value]) => {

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

            },
        );

        return this.http.get<PaginatedTickets>(
            this.url,
            { params },
        );

    }

    findOne(id: string): Observable<Ticket> {

        return this.http.get<Ticket>(
            `${this.url}/${id}`,
        );

    }

    create(data: CreateTicket): Observable<Ticket> {

        return this.http.post<Ticket>(
            this.url,
            data,
        );

    }

    update(
        id: string,
        data: UpdateTicket,
    ): Observable<Ticket> {

        return this.http.patch<Ticket>(
            `${this.url}/${id}`,
            data,
        );

    }

    remove(id: string): Observable<void> {

        return this.http.delete<void>(
            `${this.url}/${id}`,
        );

    }

}