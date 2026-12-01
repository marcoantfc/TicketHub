import {
    Injectable,
    NotFoundException,
    ForbiddenException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';

import {
    Repository,
    Brackets,
} from 'typeorm';

import { Ticket } from './entities/ticket.entity.js';
import { TicketStatus } from './enums/ticket-status.enum.js';

import { CreateTicketDto } from './dto/create-ticket.dto.js';
import { UpdateTicketDto } from './dto/update-ticket.dto.js';
import { QueryTicketDto } from './dto/query-ticket.dto.js';

import { UserRole } from '../users/enums/user-role.enum.js';

import type {
    AuthUser,
} from '../auth/interfaces/auth-user.interface.js';

@Injectable()
export class TicketsService {

    constructor(

        @InjectRepository(Ticket)
        private readonly ticketsRepository: Repository<Ticket>,

    ) {}

    // Listar tickets autorizados
    async findAll(
        user: AuthUser,
        filters: QueryTicketDto = new QueryTicketDto(),
    ) {

        const page = filters.page ?? 1;
        const limit = filters.limit ?? 10;

        const query = this.ticketsRepository
            .createQueryBuilder('ticket')
            .where('ticket.tenantId = :tenantId', {
                tenantId: user.tenantId,
            });

        // Un usuario normal solo ve sus propios tickets
        if (user.role === UserRole.USER) {

            query.andWhere(
                'ticket.createdBy = :userId',
                {
                    userId: user.id,
                },
            );

        }

        if (filters.status) {

            query.andWhere(
                'ticket.status = :status',
                {
                    status: filters.status,
                },
            );

        }

        if (filters.priority) {

            query.andWhere(
                'ticket.priority = :priority',
                {
                    priority: filters.priority,
                },
            );

        }

        if (filters.search?.trim()) {

            const search = `%${filters.search.trim()}%`;

            query.andWhere(
                new Brackets(qb => {

                    qb.where(
                        'ticket.title ILIKE :search',
                        { search },
                    ).orWhere(
                        'ticket.description ILIKE :search',
                        { search },
                    );

                }),
            );

        }

        const [data, total] = await query
            .orderBy('ticket.createdAt', 'DESC')
            .addOrderBy('ticket.id', 'DESC')
            .skip((page - 1) * limit)
            .take(limit)
            .getManyAndCount();

        return {
            data,
            meta: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit),
            },
        };

    }

    // Consultar un ticket autorizado
    async findOne(
        id: string,
        user: AuthUser,
    ): Promise<Ticket> {

        const ticket =
            await this.ticketsRepository.findOneBy({

                id,

                tenantId: user.tenantId,

                ...(user.role === UserRole.USER
                    ? { createdBy: user.id }
                    : {}),

            });

        if (!ticket) {

            throw new NotFoundException(
                'Ticket no encontrado',
            );

        }

        return ticket;

    }

    // Crear ticket dentro de la empresa autenticada
    async create(
        dto: CreateTicketDto,
        user: AuthUser,
    ): Promise<Ticket> {

        const ticket = this.ticketsRepository.create({

            title: dto.title,

            description: dto.description,

            priority: dto.priority,

            status: TicketStatus.OPEN,

            tenantId: user.tenantId,

            createdBy: user.id,

        });

        return this.ticketsRepository.save(ticket);

    }

    // Actualizar ticket
    async update(
        id: string,
        dto: UpdateTicketDto,
        user: AuthUser,
    ): Promise<Ticket> {

        if (
            user.role !== UserRole.ADMIN &&
            user.role !== UserRole.AGENT
        ) {

            throw new ForbiddenException(
                'No tienes permisos para actualizar tickets',
            );

        }

        const ticket = await this.findOne(id, user);

        this.ticketsRepository.merge(ticket, {

            ...(dto.title !== undefined
                ? { title: dto.title }
                : {}),

            ...(dto.description !== undefined
                ? { description: dto.description }
                : {}),

            ...(dto.priority !== undefined
                ? { priority: dto.priority }
                : {}),

            ...(dto.status !== undefined
                ? { status: dto.status }
                : {}),

        });

        return this.ticketsRepository.save(ticket);

    }

    // Eliminación lógica
    async remove(
        id: string,
        user: AuthUser,
    ): Promise<void> {

        if (user.role !== UserRole.ADMIN) {

            throw new ForbiddenException(
                'No tienes permisos para eliminar tickets',
            );

        }

        const ticket = await this.findOne(id, user);

        await this.ticketsRepository.softRemove(ticket);

    }

}