import {
    describe,
    it,
    expect,
    beforeEach,
    vi,
} from 'vitest';

import {
    NotFoundException,
    ForbiddenException,
} from '@nestjs/common';

import type { Repository } from 'typeorm';

import { TicketsService } from './tickets.service.js';
import { Ticket } from './entities/ticket.entity.js';

import { TicketPriority } from './enums/ticket-priority.enum.js';
import { TicketStatus } from './enums/ticket-status.enum.js';

import { UserRole } from '../users/enums/user-role.enum.js';

import type {
    AuthUser,
} from '../auth/interfaces/auth-user.interface.js';

describe('TicketsService - Tenant Isolation', () => {

    let service: TicketsService;

    const repository = {

        findOneBy: vi.fn(),
        create: vi.fn(),
        save: vi.fn(),
        merge: vi.fn(),
        softRemove: vi.fn(),

    };

    const adminA: AuthUser = {

        id: 'admin-a',
        tenantId: 'tenant-a',
        name: 'Administrator A',
        email: 'admin@empresa-a.example',
        role: UserRole.ADMIN,

    };

    const adminB: AuthUser = {

        ...adminA,

        id: 'admin-b',
        tenantId: 'tenant-b',

    };

    const normalUser: AuthUser = {

        ...adminA,

        id: 'user-a',
        role: UserRole.USER,

    };

    const ticket = {

        id: 'ticket-a',
        tenantId: adminA.tenantId,
        createdBy: adminA.id,
        title: 'Network problem',
        description: 'Network connection is unavailable',
        priority: TicketPriority.HIGH,
        status: TicketStatus.OPEN,

    };

    beforeEach(() => {

        vi.resetAllMocks();

        service = new TicketsService(
            repository as unknown as Repository<Ticket>,
        );

    });

    it('should create a ticket in the authenticated tenant', async () => {

        repository.create.mockReturnValue(ticket);

        repository.save.mockResolvedValue(ticket);

        await service.create({

            title: ticket.title,
            description: ticket.description,
            priority: ticket.priority,

        }, adminA);

        expect(repository.create).toHaveBeenCalledWith(
            expect.objectContaining({

                tenantId: adminA.tenantId,
                createdBy: adminA.id,
                status: TicketStatus.OPEN,

            }),
        );

    });

    it('should find a ticket from the same tenant', async () => {

        repository.findOneBy.mockResolvedValue(ticket);

        const result = await service.findOne(
            ticket.id,
            adminA,
        );

        expect(result).toEqual(ticket);

        expect(repository.findOneBy).toHaveBeenCalledWith({

            id: ticket.id,
            tenantId: adminA.tenantId,

        });

    });

    it('should reject access from another tenant', async () => {

        repository.findOneBy.mockResolvedValue(null);

        await expect(

            service.findOne(
                ticket.id,
                adminB,
            ),

        ).rejects.toThrow(NotFoundException);

        expect(repository.findOneBy).toHaveBeenCalledWith({

            id: ticket.id,
            tenantId: adminB.tenantId,

        });

    });

    it('should restrict normal users to their own tickets', async () => {

        repository.findOneBy.mockResolvedValue(null);

        await expect(

            service.findOne(
                ticket.id,
                normalUser,
            ),

        ).rejects.toThrow(NotFoundException);

        expect(repository.findOneBy).toHaveBeenCalledWith({

            id: ticket.id,
            tenantId: normalUser.tenantId,
            createdBy: normalUser.id,

        });

    });

    it('should prevent normal users from updating tickets', async () => {

        await expect(

            service.update(

                ticket.id,

                {
                    status: TicketStatus.RESOLVED,
                },

                normalUser,

            ),

        ).rejects.toThrow(ForbiddenException);

        expect(repository.save).not.toHaveBeenCalled();

    });

    it('should prevent agents from deleting tickets', async () => {

        const agent: AuthUser = {

            ...adminA,

            role: UserRole.AGENT,

        };

        await expect(

            service.remove(ticket.id, agent),

        ).rejects.toThrow(ForbiddenException);

        expect(repository.softRemove).not.toHaveBeenCalled();

    });

    it('should prevent cross-tenant updates', async () => {

        repository.findOneBy.mockResolvedValue(null);

        await expect(

            service.update(

                ticket.id,

                {
                    status: TicketStatus.CLOSED,
                },

                adminB,

            ),

        ).rejects.toThrow(NotFoundException);

        expect(repository.save).not.toHaveBeenCalled();

    });

    it('should prevent cross-tenant deletions', async () => {

        repository.findOneBy.mockResolvedValue(null);

        await expect(

            service.remove(
                ticket.id,
                adminB,
            ),

        ).rejects.toThrow(NotFoundException);

        expect(repository.softRemove).not.toHaveBeenCalled();

    });

    it('should allow administrators to delete authorized tickets', async () => {

        repository.findOneBy.mockResolvedValue(ticket);

        repository.softRemove.mockResolvedValue(ticket);

        await service.remove(
            ticket.id,
            adminA,
        );

        expect(repository.softRemove)
            .toHaveBeenCalledWith(ticket);

    });

});