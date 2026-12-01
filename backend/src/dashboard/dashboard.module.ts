import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { DashboardController } from './dashboard.controller.js';
import { DashboardService } from './dashboard.service.js';

import { Ticket } from '../tickets/entities/ticket.entity.js';

import { AuthModule } from '../auth/auth.module.js';

@Module({

    imports: [

        TypeOrmModule.forFeature([
            Ticket,
        ]),

        AuthModule,

    ],

    controllers: [
        DashboardController,
    ],

    providers: [
        DashboardService,
    ],

})
export class DashboardModule {}