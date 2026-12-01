import {
    Injectable,
    UnauthorizedException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { JwtService } from '@nestjs/jwt';

import { Repository } from 'typeorm';
import { compare } from 'bcryptjs';

import { User } from '../users/entities/user.entity.js';

import { Tenant } from '../tenants/entities/tenant.entity.js';

import { LoginDto } from './dto/login.dto.js';

import type {
    JwtPayload,
} from './interfaces/jwt-payload.interface.js';

@Injectable()
export class AuthService {

    constructor(

        @InjectRepository(User)
        private readonly usersRepository: Repository<User>,

        @InjectRepository(Tenant)
        private readonly tenantsRepository: Repository<Tenant>,

        private readonly jwtService: JwtService,

    ) {}

    async login(loginDto: LoginDto) {

        const tenant =
            await this.tenantsRepository.findOneBy({
                slug: loginDto.tenant,
                isActive: true,
            });

        if (!tenant) {
            throw new UnauthorizedException(
                'Credenciales incorrectas',
            );
        }

        const user = await this.usersRepository
            .createQueryBuilder('user')
            .addSelect('user.passwordHash')
            .where('user.email = :email', {
                email: loginDto.email.trim().toLowerCase(),
            })
            .andWhere('user.tenantId = :tenantId', {
                tenantId: tenant.id,
            })
            .andWhere('user.isActive = :isActive', {
                isActive: true,
            })
            .getOne();

        if (!user) {

            throw new UnauthorizedException(
                'Credenciales incorrectas',
            );

        }

        const validPassword = await compare(
            loginDto.password,
            user.passwordHash,
        );

        if (!validPassword) {

            throw new UnauthorizedException(
                'Credenciales incorrectas',
            );

        }

        const payload: JwtPayload = {
            sub: user.id,
            tenantId: tenant.id,
            email: user.email,
            role: user.role,
        };

        const accessToken =
            await this.jwtService.signAsync(payload);

        return {

            access_token: accessToken,

            token_type: 'Bearer',

            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role,
            },

            tenant: {
                id: tenant.id,
                name: tenant.name,
                slug: tenant.slug,
            },

        };
    }
}