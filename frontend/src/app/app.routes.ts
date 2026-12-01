import { Routes } from '@angular/router';

import {
    authGuard,
} from './core/guards/auth.guard';

import {
    guestGuard,
} from './core/guards/guest.guard';

export const routes: Routes = [

    {
        path: 'login',

        canActivate: [
            guestGuard,
        ],

        loadComponent: () => import(
            './features/auth/login/login.component'
        ).then(
            component => component.LoginComponent,
        ),

        title: 'Iniciar sesión | TicketHub',
    },

    {
        path: '',

        canActivate: [
            authGuard,
        ],

        loadComponent: () => import(
            './layouts/admin-layout/admin-layout.component'
        ).then(
            component => component.AdminLayoutComponent,
        ),

        children: [

            {
                path: '',

                redirectTo: 'dashboard',

                pathMatch: 'full',
            },

            {
                path: 'dashboard',

                loadComponent: () => import(
                    './features/dashboard/dashboard/dashboard.component'
                ).then(
                    component => component.DashboardComponent,
                ),

                title: 'Dashboard | TicketHub',
            },

            {
                path: 'tickets',

                loadComponent: () => import(
                    './features/tickets/ticket-list/ticket-list.component'
                ).then(
                    component => component.TicketListComponent,
                ),

                title: 'Tickets | TicketHub',
            },

        ],

    },

    {
        path: '**',

        redirectTo: 'dashboard',
    },

];