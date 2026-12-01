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
    ],

    controllers: [
        AppController,
    ],

    providers: [
        AppService,
    ],
})
export class AppModule {}