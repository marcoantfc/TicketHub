import {
    Injectable,
    NotFoundException,
} from '@nestjs/common';

import {
    InjectRepository,
} from '@nestjs/typeorm';

import { Repository } from 'typeorm';

import { Ticket } from './entities/ticket.entity.js';

import {
    TicketStatus,
} from './enums/ticket-status.enum.js';

import {
    CreateTicketDto,
} from './dto/create-ticket.dto.js';

import {
    UpdateTicketDto,
} from './dto/update-ticket.dto.js';

@Injectable()
export class TicketsService {

    constructor(

        @InjectRepository(Ticket)
        private readonly ticketsRepository: Repository<Ticket>,

    ) {}

    // Obtener todos los tickets
    async findAll(): Promise<Ticket[]> {

        return this.ticketsRepository.find({
            order: {
                createdAt: 'DESC',
            },
        });

    }

    // Buscar ticket por ID
    async findOne(id: string): Promise<Ticket> {

        const ticket =
            await this.ticketsRepository.findOneBy({
                id,
            });

        if (!ticket) {

            throw new NotFoundException(
                `Ticket ${id} no encontrado`,
            );

        }

        return ticket;
    }

    // Crear ticket
    async create(
        createTicketDto: CreateTicketDto,
    ): Promise<Ticket> {

        const ticket =
            this.ticketsRepository.create({
                ...createTicketDto,
                status: TicketStatus.OPEN,
            });

        return this.ticketsRepository.save(
            ticket,
        );

    }

    // Actualizar ticket
    async update(
        id: string,
        updateTicketDto: UpdateTicketDto,
    ): Promise<Ticket> {

        const ticket =
            await this.findOne(id);

        this.ticketsRepository.merge(
            ticket,
            updateTicketDto,
        );

        return this.ticketsRepository.save(
            ticket,
        );

    }

    // Eliminación lógica
    async remove(id: string): Promise<void> {

        const ticket =
            await this.findOne(id);

        await this.ticketsRepository.softRemove(
            ticket,
        );

    }
}