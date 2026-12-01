import {
    Controller,
    Get,
    UseGuards,
} from '@nestjs/common';

import {
    ApiTags,
    ApiBearerAuth,
    ApiOperation,
} from '@nestjs/swagger';

import { DashboardService } from './dashboard.service.js';

import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';

import { Roles } from '../auth/decorators/roles.decorator.js';

import {
    CurrentUser,
} from '../auth/decorators/current-user.decorator.js';

import type {
    AuthUser,
} from '../auth/interfaces/auth-user.interface.js';

import { UserRole } from '../users/enums/user-role.enum.js';

@ApiTags('Dashboard')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('api/dashboard')
export class DashboardController {

    constructor(
        private readonly dashboardService: DashboardService,
    ) {}

    @Get('stats')
    @Roles(
        UserRole.ADMIN,
        UserRole.AGENT,
        UserRole.USER,
    )
    @ApiOperation({
        summary: 'Obtener indicadores de tickets',
    })
    getStats(
        @CurrentUser() user: AuthUser,
    ) {

        return this.dashboardService.getStats(user);

    }

}