import {
    Component,
    OnInit,
    inject,
    signal,
    computed,
    ViewChild,
    ElementRef,
    DestroyRef,
} from '@angular/core';

import {
    ReactiveFormsModule,
    FormBuilder,
    FormControl,
    Validators,
} from '@angular/forms';

import {
    DatePipe,
    DecimalPipe,
} from '@angular/common';

import {
    Subject,
    EMPTY,
    Observable,
    switchMap,
    debounceTime,
    catchError,
    finalize,
    forkJoin,
} from 'rxjs';

import {
    takeUntilDestroyed,
} from '@angular/core/rxjs-interop';

import { AuthService } from '../../../core/services/auth.service';

import { UsersService } from '../../../core/services/users.service';

import type {
    UserRole,
} from '../../../core/models/auth.model';

import {
    USER_ROLE_LABELS,
} from '../../../core/models/user.model';

import type {
    ManagedUser,
    UserStats,
    UserFilters,
} from '../../../core/models/user.model';

import type {
    PaginationMeta,
} from '../../../core/models/ticket.model';

type ModalMode = 'create' | 'edit' | 'status' | 'password';

@Component({

    selector: 'app-user-list',

    standalone: true,

    imports: [
        ReactiveFormsModule,
        DatePipe,
        DecimalPipe,
    ],

    templateUrl: './user-list.component.html',

    styleUrl: './user-list.component.scss',

})
export class UserListComponent implements OnInit {

    readonly auth = inject(AuthService);

    private readonly usersService = inject(UsersService);

    private readonly fb = inject(FormBuilder);

    private readonly destroyRef = inject(DestroyRef);

    private readonly reload$ = new Subject<void>();

    @ViewChild('userDialog', { static: true })
    private userDialog!: ElementRef<HTMLDialogElement>;

    readonly users = signal<ManagedUser[]>([]);

    readonly stats = signal<UserStats>({

        total: 0,

        active: 0,

        inactive: 0,

    });

    readonly meta = signal<PaginationMeta>({

        total: 0,

        page: 1,

        limit: 10,

        totalPages: 0,

    });

    readonly page = signal(1);

    readonly limit = signal(10);

    readonly loading = signal(false);

    readonly saving = signal(false);

    readonly errorMessage = signal('');

    readonly successMessage = signal('');

    readonly modalError = signal('');

    readonly selectedUser = signal<ManagedUser | null>(null);

    readonly modalMode = signal<ModalMode>('create');

    readonly showPassword = signal(false);

    readonly roleLabels = USER_ROLE_LABELS;

    readonly roles: UserRole[] = [
        'ADMIN',
        'AGENT',
        'USER',
    ];

    readonly canManage = computed(
        () => this.auth.hasRole('ADMIN'),
    );

    readonly searchControl = new FormControl('', {

        nonNullable: true,

    });

    readonly roleControl = new FormControl<UserRole | ''>('', {

        nonNullable: true,

    });

    readonly statusControl = new FormControl<
        'active' | 'inactive' | ''
    >('', {

        nonNullable: true,

    });

    readonly userForm = this.fb.nonNullable.group({

        name: [
            '',
            [
                Validators.required,
                Validators.minLength(3),
                Validators.maxLength(150),
            ],
        ],

        email: [
            '',
            [
                Validators.required,
                Validators.email,
                Validators.maxLength(255),
            ],
        ],

        role: this.fb.nonNullable.control<UserRole>(
            'USER',
            Validators.required,
        ),

        password: [
            '',
            [
                Validators.required,
                Validators.minLength(12),
                Validators.maxLength(72),
            ],
        ],

    });

    readonly passwordForm = this.fb.nonNullable.group({

        password: [
            '',
            [
                Validators.required,
                Validators.minLength(12),
                Validators.maxLength(72),
            ],
        ],

        confirmation: [
            '',
            Validators.required,
        ],

    });

    readonly modalTitle = computed(() => {

        switch (this.modalMode()) {

            case 'create':
                return 'Nuevo usuario';

            case 'edit':
                return 'Editar usuario';

            case 'status':
                return this.selectedUser()?.isActive
                    ? 'Desactivar usuario'
                    : 'Activar usuario';

            case 'password':
                return 'Restablecer contraseña';

        }

    });

    readonly firstRecord = computed(() => {

        return this.meta().total === 0

            ? 0

            : (this.meta().page - 1) * this.meta().limit + 1;

    });

    readonly lastRecord = computed(() =>

        Math.min(
            this.meta().page * this.meta().limit,
            this.meta().total,
        ),

    );

    ngOnInit(): void {

        this.reload$.pipe(

            switchMap(() => {

                this.loading.set(true);

                this.errorMessage.set('');

                return forkJoin({

                    users: this.usersService.findAll(
                        this.getFilters(),
                    ),

                    stats: this.usersService.getStats(),

                }).pipe(

                    catchError(error => {

                        if (error.status !== 401) {

                            this.errorMessage.set(
                                'No fue posible consultar los usuarios.',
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

            const totalPages = response.users.meta.totalPages;

            if (this.page() > Math.max(1, totalPages)) {

                this.page.set(Math.max(1, totalPages));

                this.loadUsers();

                return;

            }

            this.users.set(response.users.data);

            this.meta.set(response.users.meta);

            this.stats.set(response.stats);

        });

        this.searchControl.valueChanges.pipe(

            debounceTime(400),

            takeUntilDestroyed(this.destroyRef),

        ).subscribe(() => this.resetPage());

        this.roleControl.valueChanges.pipe(

            takeUntilDestroyed(this.destroyRef),

        ).subscribe(() => this.resetPage());

        this.statusControl.valueChanges.pipe(

            takeUntilDestroyed(this.destroyRef),

        ).subscribe(() => this.resetPage());

        this.loadUsers();

    }

    private getFilters(): UserFilters {

        return {

            page: this.page(),

            limit: this.limit(),

            search: this.searchControl.value.trim() || undefined,

            role: this.roleControl.value || undefined,

            status: this.statusControl.value || undefined,

        };

    }

    loadUsers(): void {

        this.reload$.next();

    }

    private resetPage(): void {

        this.page.set(1);

        this.loadUsers();

    }

    clearFilters(): void {

        this.searchControl.setValue('', {
            emitEvent: false,
        });

        this.roleControl.setValue('', {
            emitEvent: false,
        });

        this.statusControl.setValue('', {
            emitEvent: false,
        });

        this.resetPage();

    }

    changePage(page: number): void {

        if (
            page < 1 ||
            page > this.meta().totalPages
        ) {
            return;
        }

        this.page.set(page);

        this.loadUsers();

    }

    changeLimit(value: string): void {

        const limit = Number(value);

        if (![5, 10, 25, 50].includes(limit)) {
            return;
        }

        this.limit.set(limit);

        this.resetPage();

    }

    initials(name: string): string {

        return name
            .split(' ')
            .filter(Boolean)
            .slice(0, 2)
            .map(word => word.charAt(0))
            .join('')
            .toUpperCase();

    }

    isCurrentUser(user: ManagedUser): boolean {

        return user.id === this.auth.user()?.id;

    }

    openCreate(): void {

        if (!this.canManage()) {
            return;
        }

        this.selectedUser.set(null);

        this.userForm.reset({

            name: '',

            email: '',

            role: 'USER',

            password: '',

        });

        this.userForm.controls.password.enable();

        this.userForm.controls.role.enable();

        this.openModal('create');

    }

    openEdit(user: ManagedUser): void {

        if (!this.canManage()) {
            return;
        }

        this.selectedUser.set(user);

        this.userForm.reset({

            name: user.name,

            email: user.email,

            role: user.role,

            password: '',

        });

        this.userForm.controls.password.disable();

        this.userForm.controls.role.enable();

        if (this.isCurrentUser(user)) {

            this.userForm.controls.role.disable();

        }

        this.openModal('edit');

    }

    openStatus(user: ManagedUser): void {

        if (
            !this.canManage() ||
            this.isCurrentUser(user)
        ) {
            return;
        }

        this.selectedUser.set(user);

        this.openModal('status');

    }

    openPassword(user: ManagedUser): void {

        if (!this.canManage()) {
            return;
        }

        this.selectedUser.set(user);

        this.passwordForm.reset({

            password: '',

            confirmation: '',

        });

        this.openModal('password');

    }

    private openModal(mode: ModalMode): void {

        this.modalMode.set(mode);

        this.modalError.set('');

        this.showPassword.set(false);

        if (!this.userDialog.nativeElement.open) {

            this.userDialog.nativeElement.showModal();

        }

    }

    closeModal(): void {

        if (this.saving()) {
            return;
        }

        this.userDialog.nativeElement.close();

        this.userForm.controls.password.setValue('');

        this.passwordForm.reset();

        this.modalError.set('');

        this.showPassword.set(false);

    }

    onDialogCancel(event: Event): void {

        event.preventDefault();

        this.closeModal();

    }

    saveUser(): void {

        if (!this.canManage() || this.saving()) {
            return;
        }

        if (this.userForm.invalid) {

            this.userForm.markAllAsTouched();

            return;

        }

        const values = this.userForm.getRawValue();

        const data = {

            name: values.name.trim(),

            email: values.email.trim().toLowerCase(),

            role: values.role,

        };

        if (data.name.length < 3) {

            this.modalError.set(
                'Introduce un nombre válido.',
            );

            return;

        }

        if (this.modalMode() === 'create') {

            this.execute(

                this.usersService.create({

                    ...data,

                    password: values.password,

                }),

                'Usuario registrado correctamente.',

                true,

            );

        } else if (this.modalMode() === 'edit') {

            const user = this.selectedUser();

            if (!user) {
                return;
            }

            this.execute(

                this.usersService.update(
                    user.id,
                    data,
                ),

                'Usuario actualizado correctamente.',

            );

        }

    }

    confirmStatus(): void {

        const user = this.selectedUser();

        if (
            !user ||
            !this.canManage() ||
            this.isCurrentUser(user)
        ) {
            return;
        }

        this.execute(

            this.usersService.setStatus(
                user.id,
                !user.isActive,
            ),

            user.isActive

                ? 'Usuario desactivado correctamente.'

                : 'Usuario activado correctamente.',

        );

    }

    savePassword(): void {

        const user = this.selectedUser();

        if (!user || !this.canManage()) {
            return;
        }

        if (this.passwordForm.invalid) {

            this.passwordForm.markAllAsTouched();

            return;

        }

        const values = this.passwordForm.getRawValue();

        if (values.password !== values.confirmation) {

            this.modalError.set(
                'Las contraseñas no coinciden.',
            );

            return;

        }

        this.execute(

            this.usersService.resetPassword(
                user.id,
                values.password,
            ),

            'Contraseña restablecida correctamente.',

        );

    }

    private execute(
        request: Observable<unknown>,
        message: string,
        resetPage = false,
    ): void {

        if (this.saving()) {
            return;
        }

        this.saving.set(true);

        this.modalError.set('');

        this.successMessage.set('');

        request.pipe(

            takeUntilDestroyed(this.destroyRef),

            finalize(() => {

                this.saving.set(false);

            }),

        ).subscribe({

            next: () => {

                this.saving.set(false);

                this.closeModal();

                this.successMessage.set(message);

                if (resetPage) {

                    this.page.set(1);

                }

                this.loadUsers();

                this.auth.getProfile().pipe(

                    takeUntilDestroyed(this.destroyRef),

                    catchError(() => EMPTY),

                ).subscribe();

            },

            error: error => {

                const messages: Record<number, string> = {

                    400: 'Verifica los datos ingresados.',

                    403: 'No tienes permisos para esta operación.',

                    404: 'El usuario no está disponible.',

                    409: 'El correo ya está registrado en esta empresa.',

                };

                this.modalError.set(

                    messages[error.status] ??

                    'No fue posible completar la operación.',

                );

            },

        });

    }

}