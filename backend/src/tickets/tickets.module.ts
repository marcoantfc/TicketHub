import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { TicketsController } from './tickets.controller.js';
import { TicketsService } from './tickets.service.js';
import { Ticket } from './entities/ticket.entity.js';

import { AuthModule } from '../auth/auth.module.js';

@Module({

    imports: [

        TypeOrmModule.forFeature([
            Ticket,
        ]),

        AuthModule,

    ],

    controllers: [
        TicketsController,
    ],

    providers: [
        TicketsService,
    ],

    exports: [
        TicketsService,
    ],

})
export class TicketsModule {}