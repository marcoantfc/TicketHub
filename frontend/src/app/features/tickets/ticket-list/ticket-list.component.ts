import {
    Component,
    OnInit,
    computed,
    inject,
    signal,
    DestroyRef,
    ElementRef,
    ViewChild,
} from '@angular/core';

import {
    DatePipe,
    DecimalPipe,
} from '@angular/common';

import {
    ReactiveFormsModule,
    FormBuilder,
    Validators,
    FormControl,
} from '@angular/forms';

import {
    Subject,
    EMPTY,
    debounceTime,
    distinctUntilChanged,
    switchMap,
    catchError,
    finalize,
} from 'rxjs';

import {
    takeUntilDestroyed,
} from '@angular/core/rxjs-interop';

import {
    AuthService,
} from '../../../core/services/auth.service';

import {
    TicketsService,
} from '../../../core/services/tickets.service';

import {
    TICKET_STATUS_LABELS,
    TICKET_PRIORITY_LABELS,
} from '../../../core/models/ticket.model';

import type {
    Ticket,
    TicketStatus,
    TicketPriority,
    PaginationMeta,
    TicketFilters,
} from '../../../core/models/ticket.model';

type ModalMode = 'create' | 'edit' | 'view' | 'delete';

@Component({

    selector: 'app-ticket-list',

    standalone: true,

    imports: [
        ReactiveFormsModule,
        DatePipe,
        DecimalPipe,
    ],

    templateUrl: './ticket-list.component.html',

    styleUrl: './ticket-list.component.scss',

})
export class TicketListComponent implements OnInit {

    readonly auth = inject(AuthService);

    private readonly ticketsService = inject(TicketsService);

    private readonly fb = inject(FormBuilder);

    private readonly destroyRef = inject(DestroyRef);

    @ViewChild('ticketDialog', { static: true })
    private ticketDialog!: ElementRef<HTMLDialogElement>;

    private readonly reload$ = new Subject<void>();

    // Estado del listado

    readonly tickets = signal<Ticket[]>([]);

    readonly loading = signal(false);

    readonly saving = signal(false);

    readonly errorMessage = signal('');

    readonly successMessage = signal('');

    readonly modalError = signal('');

    readonly selectedTicket = signal<Ticket | null>(null);

    readonly modalMode = signal<ModalMode>('create');

    readonly page = signal(1);

    readonly limit = signal(10);

    readonly meta = signal<PaginationMeta>({

        total: 0,

        page: 1,

        limit: 10,

        totalPages: 0,

    });

    // Filtros

    readonly searchControl = new FormControl('', {
        nonNullable: true,
    });

    readonly statusControl =
        new FormControl<TicketStatus | ''>('', {
            nonNullable: true,
        });

    readonly priorityControl =
        new FormControl<TicketPriority | ''>('', {
            nonNullable: true,
        });

    readonly statusLabels = TICKET_STATUS_LABELS;

    readonly priorityLabels = TICKET_PRIORITY_LABELS;

    readonly statuses =
        Object.keys(TICKET_STATUS_LABELS) as TicketStatus[];

    readonly priorities =
        Object.keys(TICKET_PRIORITY_LABELS) as TicketPriority[];

    // Permisos

    readonly canEdit = computed(() =>

        this.auth.hasRole('ADMIN', 'AGENT'),

    );

    readonly canDelete = computed(() =>

        this.auth.hasRole('ADMIN'),

    );

    // Formulario

    readonly ticketForm = this.fb.nonNullable.group({

        title: [
            '',
            [
                Validators.required,
                Validators.minLength(5),
                Validators.maxLength(150),
                Validators.pattern(/\S/),
            ],
        ],

        description: [
            '',
            [
                Validators.required,
                Validators.minLength(10),
                Validators.maxLength(2000),
                Validators.pattern(/\S/),
            ],
        ],

        priority: this.fb.nonNullable.control<TicketPriority>(
            'MEDIUM',
            Validators.required,
        ),

        status: this.fb.nonNullable.control<TicketStatus>(
            'OPEN',
            Validators.required,
        ),

    });

    // Título dinámico del modal

    readonly modalTitle = computed(() => {

        switch (this.modalMode()) {

            case 'create':
                return 'Nuevo ticket';

            case 'edit':
                return 'Editar ticket';

            case 'view':
                return 'Detalle del ticket';

            case 'delete':
                return 'Eliminar ticket';

        }

    });

    // Paginación

    readonly firstRecord = computed(() => {

        if (this.meta().total === 0) {
            return 0;
        }

        return (this.meta().page - 1) *
            this.meta().limit + 1;

    });

    readonly lastRecord = computed(() =>

        Math.min(
            this.meta().page * this.meta().limit,
            this.meta().total,
        ),

    );

    readonly pages = computed(() => {

        const current = this.meta().page;

        const total = this.meta().totalPages;

        const start = Math.max(
            1,
            Math.min(current - 2, total - 4),
        );

        const end = Math.min(total, start + 4);

        const result: number[] = [];

        for (let i = start; i <= end; i++) {
            result.push(i);
        }

        return result;

    });

    ngOnInit(): void {

        // Flujo principal de consultas

        this.reload$.pipe(

            switchMap(() => {

                this.loading.set(true);

                this.errorMessage.set('');

                return this.ticketsService.findAll(
                    this.getFilters(),
                ).pipe(

                    catchError(error => {

                        if (error.status !== 401) {

                            this.errorMessage.set(
                                'No fue posible consultar los tickets.',
                            );

                        }

                        return EMPTY;

                    }),

                    finalize(() => {

                        this.loading.set(false);

                    }),

                );

            }),

            takeUntilDestroyed(this.destroyRef),

        ).subscribe(response => {

            this.tickets.set(response.data);

            this.meta.set(response.meta);

        });

        // Búsqueda automática

        this.searchControl.valueChanges.pipe(

            debounceTime(400),

            distinctUntilChanged(),

            takeUntilDestroyed(this.destroyRef),

        ).subscribe(() => {

            this.page.set(1);

            this.loadTickets();

        });

        // Filtro de estatus

        this.statusControl.valueChanges.pipe(

            takeUntilDestroyed(this.destroyRef),

        ).subscribe(() => {

            this.page.set(1);

            this.loadTickets();

        });

        // Filtro de prioridad

        this.priorityControl.valueChanges.pipe(

            takeUntilDestroyed(this.destroyRef),

        ).subscribe(() => {

            this.page.set(1);

            this.loadTickets();

        });

        this.loadTickets();

    }

    private getFilters(): TicketFilters {

        return {

            page: this.page(),

            limit: this.limit(),

            search: this.searchControl.value.trim() || undefined,

            status: this.statusControl.value || undefined,

            priority: this.priorityControl.value || undefined,

        };

    }

    loadTickets(): void {

        this.reload$.next();

    }

    clearFilters(): void {

        this.searchControl.setValue('', {
            emitEvent: false,
        });

        this.statusControl.setValue('', {
            emitEvent: false,
        });

        this.priorityControl.setValue('', {
            emitEvent: false,
        });

        this.page.set(1);

        this.loadTickets();

    }

    changePage(page: number): void {

        if (
            page < 1 ||
            page > this.meta().totalPages ||
            page === this.page()
        ) {
            return;
        }

        this.page.set(page);

        this.loadTickets();

    }

    changeLimit(value: string): void {

        const limit = Number(value);

        if (![5, 10, 25, 50].includes(limit)) {
            return;
        }

        this.limit.set(limit);

        this.page.set(1);

        this.loadTickets();

    }

    // Abrir modal de creación

    openCreate(): void {

        this.selectedTicket.set(null);

        this.modalMode.set('create');

        this.modalError.set('');

        this.ticketForm.reset({

            title: '',

            description: '',

            priority: 'MEDIUM',

            status: 'OPEN',

        });

        this.showDialog();

    }

    // Consultar detalles

    openView(ticket: Ticket): void {

        this.selectedTicket.set(ticket);

        this.modalMode.set('view');

        this.modalError.set('');

        this.showDialog();

    }

    // Editar ticket

    openEdit(ticket: Ticket): void {

        if (!this.canEdit()) {
            return;
        }

        this.selectedTicket.set(ticket);

        this.modalMode.set('edit');

        this.modalError.set('');

        this.ticketForm.reset({

            title: ticket.title,

            description: ticket.description,

            priority: ticket.priority,

            status: ticket.status,

        });

        this.showDialog();

    }

    // Confirmar eliminación

    openDelete(ticket: Ticket): void {

        if (!this.canDelete()) {
            return;
        }

        this.selectedTicket.set(ticket);

        this.modalMode.set('delete');

        this.modalError.set('');

        this.showDialog();

    }

    private showDialog(): void {

        const dialog = this.ticketDialog.nativeElement;

        if (!dialog.open) {

            dialog.showModal();

        }

    }

    closeModal(): void {

        if (this.saving()) {
            return;
        }

        this.ticketDialog.nativeElement.close();

        this.modalError.set('');

    }

    onDialogCancel(event: Event): void {

        event.preventDefault();

        this.closeModal();

    }

    // Crear o actualizar ticket

    saveTicket(): void {

        if (this.saving()) {
            return;
        }

        if (this.ticketForm.invalid) {

            this.ticketForm.markAllAsTouched();

            return;

        }

        const mode = this.modalMode();

        if (mode !== 'create' && mode !== 'edit') {
            return;
        }

        if (mode === 'edit' && !this.canEdit()) {
            return;
        }

        const values = this.ticketForm.getRawValue();

        const data = {

            title: values.title.trim(),

            description: values.description.trim(),

            priority: values.priority,

        };

        if (
            data.title.length < 5 ||
            data.description.length < 10
        ) {

            this.modalError.set(
                'Verifica la longitud del título y la descripción.',
            );

            return;

        }

        const selected = this.selectedTicket();

        if (mode === 'edit' && !selected) {
            return;
        }

        this.saving.set(true);

        this.modalError.set('');

        this.successMessage.set('');

        const request = mode === 'create'

            ? this.ticketsService.create(data)

            : this.ticketsService.update(
                selected!.id,
                {
                    ...data,
                    status: values.status,
                },
            );

        request.pipe(

            takeUntilDestroyed(this.destroyRef),

            finalize(() => {

                this.saving.set(false);

            }),

        ).subscribe({

            next: () => {

                this.saving.set(false);

                this.closeModal();

                this.successMessage.set(

                    mode === 'create'

                        ? 'El ticket se registró correctamente.'

                        : 'El ticket se actualizó correctamente.',

                );

                if (mode === 'create') {

                    this.page.set(1);

                }

                this.loadTickets();

            },

            error: error => {

                this.handleModalError(error.status);

            },

        });

    }

    // Eliminar ticket

    confirmDelete(): void {

        const ticket = this.selectedTicket();

        if (
            !ticket ||
            !this.canDelete() ||
            this.saving() ||
            this.modalMode() !== 'delete'
        ) {
            return;
        }

        this.saving.set(true);

        this.modalError.set('');

        this.successMessage.set('');

        this.ticketsService.remove(ticket.id).pipe(

            takeUntilDestroyed(this.destroyRef),

            finalize(() => {

                this.saving.set(false);

            }),

        ).subscribe({

            next: () => {

                this.saving.set(false);

                this.closeModal();

                this.successMessage.set(
                    'El ticket se eliminó correctamente.',
                );

                if (
                    this.tickets().length === 1 &&
                    this.page() > 1
                ) {

                    this.page.update(value => value - 1);

                }

                this.loadTickets();

            },

            error: error => {

                this.handleModalError(error.status);

            },

        });

    }

    private handleModalError(status: number): void {

        switch (status) {

            case 400:

                this.modalError.set(
                    'Los datos ingresados no son válidos.',
                );

                break;

            case 403:

                this.modalError.set(
                    'No tienes permisos para realizar esta acción.',
                );

                break;

            case 404:

                this.modalError.set(
                    'El ticket ya no está disponible.',
                );

                this.loadTickets();

                break;

            case 401:

                // El interceptor cerrará la sesión.

                break;

            default:

                this.modalError.set(
                    'No fue posible completar la operación.',
                );

        }

    }

    dismissSuccess(): void {

        this.successMessage.set('');

    }

}