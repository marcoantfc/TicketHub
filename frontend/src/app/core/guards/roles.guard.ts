import { inject } from '@angular/core';

import {
    CanActivateFn,
    Router,
} from '@angular/router';

import { AuthService } from '../services/auth.service';

import type {
    UserRole,
} from '../models/auth.model';

export const rolesGuard: CanActivateFn = (route) => {

    const authService = inject(AuthService);
    const router = inject(Router);

    if (!authService.isAuthenticated()) {

        return router.createUrlTree(['/login']);

    }

    const roles = route.data['roles'] as UserRole[];

    if (!roles?.length) {

        return true;

    }

    return authService.hasRole(...roles)

        ? true

        : router.createUrlTree(['/dashboard']);

};