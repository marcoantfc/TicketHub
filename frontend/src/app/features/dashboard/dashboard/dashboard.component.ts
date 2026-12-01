import {
    Component,
    computed,
    inject,
    signal,
    OnInit,
    DestroyRef,
} from '@angular/core';

import {
    DatePipe,
    DecimalPipe,
} from '@angular/common';

import {
    forkJoin,
    finalize,
} from 'rxjs';

import {
    takeUntilDestroyed,
} from '@angular/core/rxjs-interop';

import {
    AuthService,
} from '../../../core/services/auth.service';

import {
    DashboardService,
} from '../../../core/services/dashboard.service';

import {
    TicketsService,
} from '../../../core/services/tickets.service';

import type {
    DashboardStats,
} from '../../../core/models/dashboard.model';

import {
    Ticket,
    TICKET_STATUS_LABELS,
    TICKET_PRIORITY_LABELS,
} from '../../../core/models/ticket.model';

import { RouterLink } from '@angular/router';

@Component({

    selector: 'app-dashboard',

    standalone: true,

    imports: [
        DatePipe,
        DecimalPipe,
        RouterLink,
    ],

    templateUrl: './dashboard.component.html',

    styleUrl: './dashboard.component.scss',

})
export class DashboardComponent implements OnInit {

    readonly auth = inject(AuthService);

    private readonly dashboardService =
        inject(DashboardService);

    private readonly ticketsService =
        inject(TicketsService);

    private readonly destroyRef =
        inject(DestroyRef);

    readonly loading = signal(false);

    readonly errorMessage = signal('');

    readonly lastUpdated = signal<Date | null>(null);

    readonly stats = signal<DashboardStats>({

        total: 0,

        open: 0,

        inProgress: 0,

        resolved: 0,

        closed: 0,

        critical: 0,

    });

    readonly recentTickets = signal<Ticket[]>([]);

    readonly statusLabels = TICKET_STATUS_LABELS;

    readonly priorityLabels = TICKET_PRIORITY_LABELS;

    readonly metrics = computed(() => {

        const stats = this.stats();

        return [

            {
                title: 'Total de tickets',
                value: stats.total,
                icon: 'bi-ticket-perforated',
                color: '#3b82f6',
                description: 'Incidencias registradas',
            },

            {
                title: 'Abiertos',
                value: stats.open,
                icon: 'bi-clock-history',
                color: '#f59e0b',
                description: 'Pendientes de atención',
            },

            {
                title: 'En proceso',
                value: stats.inProgress,
                icon: 'bi-arrow-repeat',
                color: '#8b5cf6',
                description: 'Actualmente en atención',
            },

            {
                title: 'Finalizados',
                value: stats.resolved + stats.closed,
                icon: 'bi-check-circle',
                color: '#22c55e',
                description: 'Resueltos y cerrados',
            },

        ];

    });

    readonly distribution = computed(() => {

        const stats = this.stats();

        return [

            {
                label: 'Abiertos',
                value: stats.open,
                color: '#f59e0b',
            },

            {
                label: 'En proceso',
                value: stats.inProgress,
                color: '#8b5cf6',
            },

            {
                label: 'Resueltos',
                value: stats.resolved,
                color: '#22c55e',
            },

            {
                label: 'Cerrados',
                value: stats.closed,
                color: '#64748b',
            },

        ];

    });

    readonly completionRate = computed(() => {

        const stats = this.stats();

        if (!stats.total) {
            return 0;
        }

        return Math.round(

            (
                (stats.resolved + stats.closed) /
                stats.total
            ) * 100,

        );

    });

    readonly donutGradient = computed(() => {

        const total = this.stats().total;

        if (total === 0) {

            return 'var(--th-border)';

        }

        let offset = 0;

        const segments = this.distribution()
            .filter(item => item.value > 0)
            .map(item => {

                const start = offset;

                offset += (item.value / total) * 100;

                return `${item.color} ${start}% ${offset}%`;

            });

        return `conic-gradient(${segments.join(', ')})`;

    });

    ngOnInit(): void {

        this.loadDashboard();

    }

    loadDashboard(): void {

        if (this.loading()) {
            return;
        }

        this.loading.set(true);

        this.errorMessage.set('');

        forkJoin({

            stats: this.dashboardService.getStats(),

            tickets: this.ticketsService.findAll({

                page: 1,

                limit: 5,

            }),

        }).pipe(

            takeUntilDestroyed(this.destroyRef),

            finalize(() => {

                this.loading.set(false);

            }),

        ).subscribe({

            next: response => {

                this.stats.set(
                    response.stats,
                );

                this.recentTickets.set(
                    response.tickets.data,
                );

                this.lastUpdated.set(new Date());

            },

            error: error => {

                if (error.status !== 401) {

                    this.errorMessage.set(
                        'No fue posible cargar el dashboard. Intenta nuevamente.',
                    );

                }

            },

        });

    }

}