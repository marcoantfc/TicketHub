import {
    describe,
    it,
    expect,
    beforeEach,
} from 'vitest';

import { NotFoundException } from '@nestjs/common';

import { TicketsService } from './tickets.service.js';
import { TicketPriority } from './enums/ticket-priority.enum.js';
import { TicketStatus } from './enums/ticket-status.enum.js';

describe('TicketsService', () => {

    let service: TicketsService;

    beforeEach(() => {
        service = new TicketsService();
    });

    it('should return all tickets', () => {

        expect(service.findAll()).toHaveLength(2);

    });

    it('should create a ticket', () => {

        const ticket = service.create({
            title: 'Network error',
            description: 'Unable to connect to the network',
            priority: TicketPriority.HIGH,
        });

        expect(ticket.id).toBeDefined();
        expect(ticket.status).toBe(TicketStatus.OPEN);
        expect(ticket.priority).toBe(TicketPriority.HIGH);
        expect(service.findAll()).toHaveLength(3);

    });

    it('should update the ticket status', () => {

        const ticket = service.findAll()[0];

        const updated = service.update(ticket.id, {
            status: TicketStatus.RESOLVED,
        });

        expect(updated.status).toBe(TicketStatus.RESOLVED);

    });

    it('should throw an exception for an unknown ticket', () => {

        expect(() => {
            service.findOne('invalid-id');
        }).toThrow(NotFoundException);

    });

    it('should delete a ticket', () => {

        const ticket = service.findAll()[0];

        service.remove(ticket.id);

        expect(service.findAll()).toHaveLength(1);

        expect(() => {
            service.findOne(ticket.id);
        }).toThrow(NotFoundException);

    });
});