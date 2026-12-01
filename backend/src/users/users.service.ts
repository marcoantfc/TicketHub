import {
    Injectable,
    NotFoundException,
    ForbiddenException,
    ConflictException,
    BadRequestException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';

import {
    Repository,
    Brackets,
    QueryFailedError,
} from 'typeorm';

import { hash } from 'bcryptjs';

import { User } from './entities/user.entity.js';

import { UserRole } from './enums/user-role.enum.js';

import { CreateUserDto } from './dto/create-user.dto.js';
import { UpdateUserDto } from './dto/update-user.dto.js';
import { QueryUserDto } from './dto/query-user.dto.js';

import type {
    AuthUser,
} from '../auth/interfaces/auth-user.interface.js';

@Injectable()
export class UsersService {

    constructor(

        @InjectRepository(User)
        private readonly usersRepository: Repository<User>,

    ) {}

    // Verificar permisos administrativos

    private assertAdmin(actor: AuthUser): void {

        if (actor.role !== UserRole.ADMIN) {

            throw new ForbiddenException(
                'No tienes permisos para administrar usuarios',
            );

        }

    }

    private assertCanRead(actor: AuthUser): void {

        if (
            actor.role !== UserRole.ADMIN &&
            actor.role !== UserRole.AGENT
        ) {

            throw new ForbiddenException(
                'No tienes permisos para consultar usuarios',
            );

        }

    }

    // Respuesta pública sin información sensible

    private toPublicUser(user: User) {

        return {

            id: user.id,

            tenantId: user.tenantId,

            name: user.name,

            email: user.email,

            role: user.role,

            isActive: user.isActive,

            createdAt: user.createdAt,

            updatedAt: user.updatedAt,

        };

    }

    // Validación de contraseña

    private async hashPassword(password: string): Promise<string> {

        if (Buffer.byteLength(password, 'utf8') > 72) {

            throw new BadRequestException(
                'La contraseña supera el límite de 72 bytes',
            );

        }

        return hash(password, 12);

    }

    // Buscar un usuario dentro de la empresa

    private async findEntity(
        id: string,
        tenantId: string,
    ): Promise<User> {

        const user = await this.usersRepository.findOneBy({

            id,

            tenantId,

        });

        if (!user) {

            throw new NotFoundException(
                'Usuario no encontrado',
            );

        }

        return user;

    }

    // Guardar y controlar correos duplicados

    private async persist(user: User): Promise<User> {

        try {

            return await this.usersRepository.save(user);

        } catch (error) {

            if (error instanceof QueryFailedError) {

                const driverError = error.driverError as {
                    code?: string;
                };

                if (driverError.code === '23505') {

                    throw new ConflictException(
                        'El correo ya está registrado en esta empresa',
                    );

                }

            }

            throw error;

        }

    }

    // Listado paginado

    async findAll(
        actor: AuthUser,
        filters: QueryUserDto = new QueryUserDto(),
    ) {

        this.assertCanRead(actor);

        const page = filters.page ?? 1;
        const limit = filters.limit ?? 10;

        const query = this.usersRepository
            .createQueryBuilder('user')
            .where('user.tenantId = :tenantId', {

                tenantId: actor.tenantId,

            });

        if (filters.search?.trim()) {

            const search = `%${filters.search.trim()}%`;

            query.andWhere(

                new Brackets(qb => {

                    qb.where(
                        'user.name ILIKE :search',
                        { search },
                    ).orWhere(
                        'user.email ILIKE :search',
                        { search },
                    );

                }),

            );

        }

        if (filters.role) {

            query.andWhere(
                'user.role = :role',
                { role: filters.role },
            );

        }

        if (filters.status) {

            query.andWhere(
                'user.isActive = :isActive',
                {
                    isActive: filters.status === 'active',
                },
            );

        }

        const [users, total] = await query

            .orderBy('user.createdAt', 'DESC')

            .addOrderBy('user.id', 'DESC')

            .skip((page - 1) * limit)

            .take(limit)

            .getManyAndCount();

        return {

            data: users.map(
                user => this.toPublicUser(user),
            ),

            meta: {

                total,

                page,

                limit,

                totalPages: Math.ceil(total / limit),

            },

        };

    }

    // Indicadores de usuarios

    async getStats(actor: AuthUser) {

        this.assertCanRead(actor);

        const result = await this.usersRepository

            .createQueryBuilder('user')

            .where('user.tenantId = :tenantId', {

                tenantId: actor.tenantId,

            })

            .select('COUNT(*)', 'total')

            .addSelect(
                'COUNT(*) FILTER (WHERE user.isActive = true)',
                'active',
            )

            .addSelect(
                'COUNT(*) FILTER (WHERE user.isActive = false)',
                'inactive',
            )

            .getRawOne<Record<string, string>>();

        return {

            total: Number(result?.total ?? 0),

            active: Number(result?.active ?? 0),

            inactive: Number(result?.inactive ?? 0),

        };

    }

    // Consultar usuario

    async findOne(
        id: string,
        actor: AuthUser,
    ) {

        this.assertCanRead(actor);

        const user = await this.findEntity(
            id,
            actor.tenantId,
        );

        return this.toPublicUser(user);

    }

    // Registrar usuario

    async create(
        dto: CreateUserDto,
        actor: AuthUser,
    ) {

        this.assertAdmin(actor);

        const name = dto.name.trim();

        const email = dto.email.trim().toLowerCase();

        if (name.length < 3) {

            throw new BadRequestException(
                'El nombre debe contener al menos 3 caracteres',
            );

        }

        const existing = await this.usersRepository.findOneBy({

            tenantId: actor.tenantId,

            email,

        });

        if (existing) {

            throw new ConflictException(
                'El correo ya está registrado en esta empresa',
            );

        }

        const user = this.usersRepository.create({

            tenantId: actor.tenantId,

            name,

            email,

            role: dto.role,

            passwordHash: await this.hashPassword(dto.password),

            isActive: true,

        });

        const saved = await this.persist(user);

        return this.toPublicUser(saved);

    }

    // Actualizar usuario

    async update(
        id: string,
        dto: UpdateUserDto,
        actor: AuthUser,
    ) {

        this.assertAdmin(actor);

        const user = await this.findEntity(
            id,
            actor.tenantId,
        );

        if (
            actor.id === user.id &&
            dto.role !== undefined &&
            dto.role !== user.role
        ) {

            throw new ForbiddenException(
                'No puedes modificar tu propio rol',
            );

        }

        if (dto.name !== undefined) {

            const name = dto.name.trim();

            if (name.length < 3) {

                throw new BadRequestException(
                    'El nombre debe contener al menos 3 caracteres',
                );

            }

            user.name = name;

        }

        if (dto.email !== undefined) {

            user.email = dto.email.trim().toLowerCase();

        }

        if (dto.role !== undefined) {

            user.role = dto.role;

        }

        const saved = await this.persist(user);

        return this.toPublicUser(saved);

    }

    // Activar o desactivar usuario

    async setStatus(
        id: string,
        isActive: boolean,
        actor: AuthUser,
    ) {

        this.assertAdmin(actor);

        const user = await this.findEntity(
            id,
            actor.tenantId,
        );

        if (actor.id === user.id && !isActive) {

            throw new ForbiddenException(
                'No puedes desactivar tu propia cuenta',
            );

        }

        user.isActive = isActive;

        const saved = await this.persist(user);

        return this.toPublicUser(saved);

    }

    // Restablecer contraseña

    async resetPassword(
        id: string,
        password: string,
        actor: AuthUser,
    ): Promise<void> {

        this.assertAdmin(actor);

        const user = await this.findEntity(
            id,
            actor.tenantId,
        );

        user.passwordHash = await this.hashPassword(password);

        await this.persist(user);

    }

}