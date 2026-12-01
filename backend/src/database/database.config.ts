import type { DataSourceOptions } from 'typeorm';

import { Ticket } from '../tickets/entities/ticket.entity.js';
import { Tenant } from '../tenants/entities/tenant.entity.js';
import { User } from '../users/entities/user.entity.js';

export function getDatabaseOptions(
    databaseUrl: string,
): DataSourceOptions {

    if (!databaseUrl) {
        throw new Error(
            'DATABASE_URL is not configured',
        );
    }

    return {
        type: 'postgres',

        url: databaseUrl,

        entities: [
            Ticket,
            Tenant,
            User,
        ],

        synchronize: false,

        logging: false,

        migrationsRun: false,
    };
}