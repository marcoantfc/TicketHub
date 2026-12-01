import { Routes } from '@angular/router';

import {
    authGuard,
} from './core/guards/auth.guard';

import {
    guestGuard,
} from './core/guards/guest.guard';

export const routes: Routes = [

    {
        path: '',

        redirectTo: 'dashboard',

        pathMatch: 'full',
    },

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
        path: 'dashboard',

        canActivate: [
            authGuard,
        ],

        loadComponent: () => import(
            './features/dashboard/dashboard/dashboard.component'
        ).then(
            component => component.DashboardComponent,
        ),

        title: 'Dashboard | TicketHub',
    },

    {
        path: '**',

        redirectTo: 'dashboard',
    },

];