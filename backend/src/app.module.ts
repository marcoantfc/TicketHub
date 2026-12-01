import { Module } from '@nestjs/common';

import {
    ConfigModule,
    ConfigService,
} from '@nestjs/config';

import { TypeOrmModule } from '@nestjs/typeorm';

import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';

import {
    TicketsModule,
} from './tickets/tickets.module.js';

import {
    getDatabaseOptions,
} from './database/database.config.js';
import { TenantsModule } from './tenants/tenants.module.js';
import { UsersModule } from './users/users.module.js';
import { AuthModule } from './auth/auth.module.js';
import { DashboardModule } from './dashboard/dashboard.module.js';

@Module({
    imports: [

        ConfigModule.forRoot({
            isGlobal: true,
        }),

        TypeOrmModule.forRootAsync({

            imports: [ConfigModule],

            inject: [ConfigService],

            useFactory: (
                configService: ConfigService,
            ) => ({
                ...getDatabaseOptions(
                    configService.getOrThrow<string>(
                        'DATABASE_URL',
                    ),
                ),
            }),

        }),

        TicketsModule,

        TenantsModule,

        UsersModule,

        AuthModule,

        DashboardModule,
    ],

    controllers: [
        AppController,
    ],

    providers: [
        AppService,
    ],
})
export class AppModule {}