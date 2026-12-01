import {
    Injectable,
    CanActivate,
    ExecutionContext,
    ForbiddenException,
    UnauthorizedException,
} from '@nestjs/common';

import { Reflector } from '@nestjs/core';

import { UserRole } from '../../users/enums/user-role.enum.js';

import { ROLES_KEY } from '../decorators/roles.decorator.js';

import type {
    AuthUser,
} from '../interfaces/auth-user.interface.js';

@Injectable()
export class RolesGuard implements CanActivate {

    constructor(
        private readonly reflector: Reflector,
    ) {}

    canActivate(context: ExecutionContext): boolean {

        const requiredRoles =
            this.reflector.getAllAndOverride<UserRole[]>(
                ROLES_KEY,
                [
                    context.getHandler(),
                    context.getClass(),
                ],
            );

        const request = context
            .switchToHttp()
            .getRequest();

        const user: AuthUser | undefined = request.user;

        if (!user) {

            throw new UnauthorizedException(
                'Usuario no autenticado',
            );

        }

        if (!requiredRoles?.length) {
            return true;
        }

        if (!requiredRoles.includes(user.role)) {

            throw new ForbiddenException(
                'No tienes permisos para realizar esta acción',
            );

        }

        return true;
    }
}