import type { DataSourceOptions } from 'typeorm';

import { Ticket } from '../tickets/entities/ticket.entity.js';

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
        ],

        synchronize: false,

        logging: false,

        migrationsRun: false,
    };
}