import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';

import { Repository } from 'typeorm';

import { Ticket } from '../tickets/entities/ticket.entity.js';
import { TicketStatus } from '../tickets/enums/ticket-status.enum.js';
import { TicketPriority } from '../tickets/enums/ticket-priority.enum.js';

import { UserRole } from '../users/enums/user-role.enum.js';

import type {
    AuthUser,
} from '../auth/interfaces/auth-user.interface.js';

@Injectable()
export class DashboardService {

    constructor(

        @InjectRepository(Ticket)
        private readonly ticketsRepository: Repository<Ticket>,

    ) {}

    async getStats(user: AuthUser) {

        const query = this.ticketsRepository
            .createQueryBuilder('ticket')
            .where(
                'ticket.tenantId = :tenantId',
                {
                    tenantId: user.tenantId,
                },
            );

        if (user.role === UserRole.USER) {

            query.andWhere(
                'ticket.createdBy = :userId',
                {
                    userId: user.id,
                },
            );

        }

        const stats = await query

            .select('COUNT(*)', 'total')

            .addSelect(
                'COUNT(*) FILTER (WHERE ticket.status = :open)',
                'open',
            )

            .addSelect(
                'COUNT(*) FILTER (WHERE ticket.status = :inProgress)',
                'inProgress',
            )

            .addSelect(
                'COUNT(*) FILTER (WHERE ticket.status = :resolved)',
                'resolved',
            )

            .addSelect(
                'COUNT(*) FILTER (WHERE ticket.status = :closed)',
                'closed',
            )

            .addSelect(
                `COUNT(*) FILTER (
                    WHERE ticket.priority = :critical
                    AND ticket.status IN (:open, :inProgress)
                )`,
                'critical',
            )

            .setParameters({

                open: TicketStatus.OPEN,

                inProgress: TicketStatus.IN_PROGRESS,

                resolved: TicketStatus.RESOLVED,

                closed: TicketStatus.CLOSED,

                critical: TicketPriority.CRITICAL,

            })

            .getRawOne<Record<string, string>>();

        return {

            total: Number(stats?.total ?? 0),

            open: Number(stats?.open ?? 0),

            inProgress: Number(stats?.inProgress ?? 0),

            resolved: Number(stats?.resolved ?? 0),

            closed: Number(stats?.closed ?? 0),

            critical: Number(stats?.critical ?? 0),

        };

    }

}