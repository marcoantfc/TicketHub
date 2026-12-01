import {
    Controller,
    Get,
    Post,
    Patch,
    Delete,
    Body,
    Param,
    Query,
    UseGuards,
    ParseUUIDPipe,
    HttpCode,
    HttpStatus,
} from '@nestjs/common';

import {
    ApiTags,
    ApiOperation,
    ApiResponse,
    ApiBearerAuth,
    ApiParam,
} from '@nestjs/swagger';

import { TicketsService } from './tickets.service.js';

import { CreateTicketDto } from './dto/create-ticket.dto.js';
import { UpdateTicketDto } from './dto/update-ticket.dto.js';
import { QueryTicketDto } from './dto/query-ticket.dto.js';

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

@ApiTags('Tickets')
@ApiBearerAuth()
@ApiResponse({
    status: 401,
    description: 'Usuario no autenticado',
})
@ApiResponse({
    status: 403,
    description: 'Permisos insuficientes',
})
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('api/tickets')
export class TicketsController {

    constructor(
        private readonly ticketsService: TicketsService,
    ) {}

    @Get()
    @Roles(
        UserRole.ADMIN,
        UserRole.AGENT,
        UserRole.USER,
    )
    @ApiOperation({
        summary: 'Listar tickets autorizados',
    })
    findAll(
        @CurrentUser() user: AuthUser,
        @Query() filters: QueryTicketDto,
    ) {

        return this.ticketsService.findAll(
            user,
            filters,
        );

    }

    @Get(':id')
    @Roles(
        UserRole.ADMIN,
        UserRole.AGENT,
        UserRole.USER,
    )
    @ApiOperation({
        summary: 'Consultar un ticket',
    })
    @ApiParam({
        name: 'id',
        type: String,
        format: 'uuid',
    })
    @ApiResponse({
        status: 404,
        description: 'Ticket no encontrado',
    })
    findOne(
        @Param('id', ParseUUIDPipe) id: string,
        @CurrentUser() user: AuthUser,
    ) {

        return this.ticketsService.findOne(
            id,
            user,
        );

    }

    @Post()
    @Roles(
        UserRole.ADMIN,
        UserRole.AGENT,
        UserRole.USER,
    )
    @ApiOperation({
        summary: 'Crear un ticket',
    })
    @ApiResponse({
        status: 201,
        description: 'Ticket creado',
    })
    create(
        @Body() dto: CreateTicketDto,
        @CurrentUser() user: AuthUser,
    ) {

        return this.ticketsService.create(
            dto,
            user,
        );

    }

    @Patch(':id')
    @Roles(
        UserRole.ADMIN,
        UserRole.AGENT,
    )
    @ApiOperation({
        summary: 'Actualizar un ticket',
    })
    @ApiParam({
        name: 'id',
        type: String,
        format: 'uuid',
    })
    update(
        @Param('id', ParseUUIDPipe) id: string,
        @Body() dto: UpdateTicketDto,
        @CurrentUser() user: AuthUser,
    ) {

        return this.ticketsService.update(
            id,
            dto,
            user,
        );

    }

    @Delete(':id')
    @Roles(UserRole.ADMIN)
    @HttpCode(HttpStatus.NO_CONTENT)
    @ApiOperation({
        summary: 'Eliminar un ticket',
    })
    @ApiParam({
        name: 'id',
        type: String,
        format: 'uuid',
    })
    async remove(
        @Param('id', ParseUUIDPipe) id: string,
        @CurrentUser() user: AuthUser,
    ): Promise<void> {

        await this.ticketsService.remove(
            id,
            user,
        );

    }

}