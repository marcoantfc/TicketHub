import {
    Component,
    computed,
    inject,
    signal,
    OnInit,
} from '@angular/core';

import {
    Router,
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    NavigationEnd,
} from '@angular/router';

import {
    filter,
} from 'rxjs';

import {
    takeUntilDestroyed,
} from '@angular/core/rxjs-interop';

import {
    AuthService,
} from '../../core/services/auth.service';

import {
    ThemeService,
} from '../../core/services/theme.service';

import type {
    UserRole,
} from '../../core/models/auth.model';

interface MenuItem {

    label: string;

    icon: string;

    route: string;

    roles: UserRole[];

    enabled: boolean;
}

@Component({

    selector: 'app-admin-layout',

    standalone: true,

    imports: [
        RouterOutlet,
        RouterLink,
        RouterLinkActive,
    ],

    templateUrl: './admin-layout.component.html',

    styleUrl: './admin-layout.component.scss',

})
export class AdminLayoutComponent implements OnInit {

    readonly auth = inject(AuthService);

    readonly themeService = inject(ThemeService);

    private readonly router = inject(Router);

    readonly sidebarCollapsed = signal(false);

    readonly mobileMenuOpen = signal(false);

    readonly profileMenuOpen = signal(false);

    readonly currentPage = signal('Dashboard');

    private readonly menu: MenuItem[] = [

        {
            label: 'Dashboard',
            icon: 'bi-grid-1x2',
            route: '/dashboard',
            roles: ['ADMIN', 'AGENT', 'USER'],
            enabled: true,
        },

        {
            label: 'Tickets',
            icon: 'bi-ticket-perforated',
            route: '/tickets',
            roles: ['ADMIN', 'AGENT', 'USER'],
            enabled: false,
        },

        {
            label: 'Usuarios',
            icon: 'bi-people',
            route: '/users',
            roles: ['ADMIN', 'AGENT'],
            enabled: false,
        },

        {
            label: 'Configuración',
            icon: 'bi-gear',
            route: '/settings',
            roles: ['ADMIN'],
            enabled: false,
        },

    ];

    readonly menuItems = computed(() => {

        const user = this.auth.user();

        if (!user) {
            return [];
        }

        return this.menu.filter(
            item => item.roles.includes(user.role),
        );

    });

    readonly initials = computed(() => {

        const name = this.auth.user()?.name ?? 'Usuario';

        return name
            .split(' ')
            .filter(Boolean)
            .slice(0, 2)
            .map(word => word.charAt(0))
            .join('')
            .toUpperCase();

    });

    readonly roleLabel = computed(() => {

        switch (this.auth.user()?.role) {

            case 'ADMIN':
                return 'Administrador';

            case 'AGENT':
                return 'Agente de soporte';

            case 'USER':
                return 'Colaborador';

            default:
                return 'Usuario';

        }

    });

    constructor() {

        this.router.events.pipe(

            filter(
                event => event instanceof NavigationEnd,
            ),

            takeUntilDestroyed(),

        ).subscribe(event => {

            const url = event.urlAfterRedirects;

            const item = this.menu.find(
                item => url.startsWith(item.route),
            );

            this.currentPage.set(
                item?.label ?? 'Workspace',
            );

            this.mobileMenuOpen.set(false);

            this.profileMenuOpen.set(false);

        });

    }

    ngOnInit(): void {

        this.auth.getProfile().subscribe({

            error: error => {

                if (error.status !== 401) {

                    console.warn(
                        'No fue posible actualizar el perfil.',
                    );

                }

            },

        });

    }

    toggleSidebar(): void {

        this.sidebarCollapsed.update(
            value => !value,
        );

    }

    toggleMobileMenu(): void {

        this.mobileMenuOpen.update(
            value => !value,
        );

    }

    toggleProfileMenu(): void {

        this.profileMenuOpen.update(
            value => !value,
        );

    }

    logout(): void {

        this.profileMenuOpen.set(false);

        this.auth.logout();

    }

}