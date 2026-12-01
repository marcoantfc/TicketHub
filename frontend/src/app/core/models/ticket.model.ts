export type TicketStatus =
    | 'OPEN'
    | 'IN_PROGRESS'
    | 'RESOLVED'
    | 'CLOSED';

export type TicketPriority =
    | 'LOW'
    | 'MEDIUM'
    | 'HIGH'
    | 'CRITICAL';

export interface Ticket {

    id: string;

    tenantId: string;

    createdBy: string;

    title: string;

    description: string;

    status: TicketStatus;

    priority: TicketPriority;

    createdAt: string;

    updatedAt: string;

    deletedAt: string | null;

}

export interface TicketFilters {

    page?: number;

    limit?: number;

    status?: TicketStatus;

    priority?: TicketPriority;

    search?: string;

}

export interface PaginationMeta {

    total: number;

    page: number;

    limit: number;

    totalPages: number;

}

export interface PaginatedTickets {

    data: Ticket[];

    meta: PaginationMeta;

}

export interface CreateTicket {

    title: string;

    description: string;

    priority: TicketPriority;

}

export interface UpdateTicket extends Partial<CreateTicket> {

    status?: TicketStatus;

}

export const TICKET_STATUS_LABELS: Record<TicketStatus, string> = {

    OPEN: 'Abierto',

    IN_PROGRESS: 'En proceso',

    RESOLVED: 'Resuelto',

    CLOSED: 'Cerrado',

};

export const TICKET_PRIORITY_LABELS: Record<TicketPriority, string> = {

    LOW: 'Baja',

    MEDIUM: 'Media',

    HIGH: 'Alta',

    CRITICAL: 'Crítica',

};