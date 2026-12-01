import 'dotenv/config';
import 'reflect-metadata';

import { DataSource } from 'typeorm';
import { fileURLToPath } from 'node:url';

import {
    getDatabaseOptions,
} from './database.config.js';

export default new DataSource({
    ...getDatabaseOptions(
        process.env.DATABASE_URL ?? '',
    ),

    migrations: [
        fileURLToPath(
            new URL(
                './migrations/*.{ts,js}',
                import.meta.url,
            ),
        ),
    ],

    migrationsTableName: 'migrations',
});