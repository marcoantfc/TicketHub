import { TicketStatus } from '../enums/ticket-status.enum.js';
import { TicketPriority } from '../enums/ticket-priority.enum.js';

export interface Ticket {
    id: string;
    title: string;
    description: string;
    status: TicketStatus;
    priority: TicketPriority;
    createdAt: Date;
    updatedAt: Date;
}