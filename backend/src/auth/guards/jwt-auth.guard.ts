import {
    CanActivate,
    ExecutionContext,
    Injectable,
    UnauthorizedException,
} from '@nestjs/common';

import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';

import { Repository } from 'typeorm';

import { User } from '../../users/entities/user.entity.js';

import type {
    JwtPayload,
} from '../interfaces/jwt-payload.interface.js';

import type {
    AuthUser,
} from '../interfaces/auth-user.interface.js';

@Injectable()
export class JwtAuthGuard implements CanActivate {

    constructor(

        private readonly jwtService: JwtService,

        @InjectRepository(User)
        private readonly usersRepository: Repository<User>,

    ) {}

    async canActivate(
        context: ExecutionContext,
    ): Promise<boolean> {

        const request = context
            .switchToHttp()
            .getRequest();

        const authorization =
            request.headers.authorization;

        if (typeof authorization !== 'string') {

            throw new UnauthorizedException(
                'Token requerido',
            );

        }

        const [type, token] = authorization.split(' ');

        if (type !== 'Bearer' || !token) {

            throw new UnauthorizedException(
                'Token inválido',
            );

        }

        let payload: JwtPayload;

        try {

            payload = await this.jwtService
                .verifyAsync<JwtPayload>(token);

        } catch {

            throw new UnauthorizedException(
                'Token inválido o expirado',
            );

        }

        if (
            typeof payload.sub !== 'string' ||
            typeof payload.tenantId !== 'string'
        ) {
            throw new UnauthorizedException(
                'Token inválido',
            );
        }

        const user = await this.usersRepository.findOne({
            where: {
                id: payload.sub,
                tenantId: payload.tenantId,
                isActive: true,
            },
            relations: {
                tenant: true,
            },
        });

        if (!user || !user.tenant?.isActive) {

            throw new UnauthorizedException(
                'Usuario o empresa no disponible',
            );

        }

        const authUser: AuthUser = {
            id: user.id,
            tenantId: user.tenantId,
            name: user.name,
            email: user.email,
            role: user.role,
        };

        request.user = authUser;

        return true;
    }
}