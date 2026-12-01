import {
    describe,
    it,
    expect,
    beforeEach,
    vi,
} from 'vitest';

import { NotFoundException } from '@nestjs/common';

import type { Repository } from 'typeorm';

import { TicketsService } from './tickets.service.js';

import { Ticket } from './entities/ticket.entity.js';

import {
    TicketStatus,
} from './enums/ticket-status.enum.js';

import {
    TicketPriority,
} from './enums/ticket-priority.enum.js';

describe('TicketsService', () => {

    let service: TicketsService;

    const repository = {
        find: vi.fn(),
        findOneBy: vi.fn(),
        create: vi.fn(),
        save: vi.fn(),
        merge: vi.fn(),
        softRemove: vi.fn(),
    };

    const ticket: Ticket = {
        id: 'test-id',
        title: 'Network error',
        description: 'Network connection is unavailable',
        status: TicketStatus.OPEN,
        priority: TicketPriority.HIGH,
        createdAt: new Date(),
        updatedAt: new Date(),
        deletedAt: null,
    };

    beforeEach(() => {

        vi.resetAllMocks();

        service = new TicketsService(
            repository as unknown as Repository<Ticket>,
        );

    });

    it('should return all tickets', async () => {

        repository.find.mockResolvedValue([
            ticket,
        ]);

        expect(
            await service.findAll(),
        ).toEqual([ticket]);

    });

    it('should find a ticket by ID', async () => {

        repository.findOneBy.mockResolvedValue(
            ticket,
        );

        expect(
            await service.findOne(ticket.id),
        ).toEqual(ticket);

    });

    it('should create a ticket', async () => {

        repository.create.mockReturnValue(
            ticket,
        );

        repository.save.mockResolvedValue(
            ticket,
        );

        const result = await service.create({
            title: ticket.title,
            description: ticket.description,
            priority: ticket.priority,
        });

        expect(result.status).toBe(
            TicketStatus.OPEN,
        );

        expect(repository.create).toHaveBeenCalledWith({
            title: ticket.title,
            description: ticket.description,
            priority: ticket.priority,
            status: TicketStatus.OPEN,
        });

        expect(repository.save).toHaveBeenCalledWith(
            ticket,
        );

    });

    it('should update the ticket status', async () => {

        const updated = {
            ...ticket,
            status: TicketStatus.RESOLVED,
        };

        repository.findOneBy.mockResolvedValue({
            ...ticket,
        });

        repository.save.mockResolvedValue(
            updated,
        );

        const result = await service.update(
            ticket.id,
            {
                status: TicketStatus.RESOLVED,
            },
        );

        expect(repository.merge).toHaveBeenCalledWith(
            expect.objectContaining({
                id: ticket.id,
            }),
            {
                status: TicketStatus.RESOLVED,
            },
        );

        expect(result.status).toBe(
            TicketStatus.RESOLVED,
        );

    });

    it('should throw when ticket does not exist', async () => {

        repository.findOneBy.mockResolvedValue(
            null,
        );

        await expect(
            service.findOne('invalid-id'),
        ).rejects.toThrow(NotFoundException);

    });

    it('should soft delete a ticket', async () => {

        repository.findOneBy.mockResolvedValue(
            ticket,
        );

        repository.softRemove.mockResolvedValue(
            ticket,
        );

        await service.remove(ticket.id);

        expect(
            repository.softRemove,
        ).toHaveBeenCalledWith(ticket);

    });

});