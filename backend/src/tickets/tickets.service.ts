import {
    Injectable,
    NotFoundException,
} from '@nestjs/common';

import { randomUUID } from 'node:crypto';

import type { Ticket } from './interfaces/ticket.interface.js';

import { TicketStatus } from './enums/ticket-status.enum.js';
import { TicketPriority } from './enums/ticket-priority.enum.js';

import { CreateTicketDto } from './dto/create-ticket.dto.js';
import { UpdateTicketDto } from './dto/update-ticket.dto.js';

@Injectable()
export class TicketsService {

    private tickets: Ticket[] = [
        {
            id: randomUUID(),
            title: 'Error de conexión a internet',
            description: 'El usuario no puede acceder a internet.',
            status: TicketStatus.OPEN,
            priority: TicketPriority.HIGH,
            createdAt: new Date(),
            updatedAt: new Date(),
        },
        {
            id: randomUUID(),
            title: 'Configuración de impresora',
            description: 'Se requiere configurar una impresora de red.',
            status: TicketStatus.IN_PROGRESS,
            priority: TicketPriority.MEDIUM,
            createdAt: new Date(),
            updatedAt: new Date(),
        },
    ];

    // Obtener todos los tickets
    findAll(): Ticket[] {
        return this.tickets;
    }

    // Buscar un ticket por ID
    findOne(id: string): Ticket {

        const ticket = this.tickets.find(
            item => item.id === id,
        );

        if (!ticket) {
            throw new NotFoundException(
                `Ticket ${id} no encontrado`,
            );
        }

        return ticket;
    }

    // Crear un ticket
    create(createTicketDto: CreateTicketDto): Ticket {

        const ticket: Ticket = {
            id: randomUUID(),
            ...createTicketDto,
            status: TicketStatus.OPEN,
            createdAt: new Date(),
            updatedAt: new Date(),
        };

        this.tickets.push(ticket);

        return ticket;
    }

    // Actualizar un ticket
    update(
        id: string,
        updateTicketDto: UpdateTicketDto,
    ): Ticket {

        const ticket = this.findOne(id);

        Object.assign(ticket, updateTicketDto, {
            updatedAt: new Date(),
        });

        return ticket;
    }

    // Eliminar un ticket
    remove(id: string): void {

        this.findOne(id);

        this.tickets = this.tickets.filter(
            ticket => ticket.id !== id,
        );
    }
}