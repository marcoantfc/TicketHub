import {
    Controller,
    Get,
    Post,
    Patch,
    Delete,
    Body,
    Param,
    ParseUUIDPipe,
    HttpCode,
    HttpStatus,
} from '@nestjs/common';

import {
    ApiTags,
    ApiOperation,
    ApiResponse,
    ApiParam,
} from '@nestjs/swagger';

import { TicketsService } from './tickets.service.js';
import { CreateTicketDto } from './dto/create-ticket.dto.js';
import { UpdateTicketDto } from './dto/update-ticket.dto.js';

@ApiTags('Tickets')
@Controller('api/tickets')
export class TicketsController {

    constructor(
        private readonly ticketsService: TicketsService,
    ) { }

    @Get()
    @ApiOperation({ summary: 'Listar todos los tickets' })
    @ApiResponse({ status: 200, description: 'Listado de tickets' })
    findAll() {
        return this.ticketsService.findAll();
    }

    @Get(':id')
    @ApiOperation({ summary: 'Consultar un ticket' })
    @ApiParam({ name: 'id', type: String, format: 'uuid' })
    @ApiResponse({ status: 404, description: 'Ticket no encontrado' })
    findOne(@Param('id', ParseUUIDPipe) id: string) {
        return this.ticketsService.findOne(id);
    }

    @Post()
    @ApiOperation({ summary: 'Crear un ticket' })
    @ApiResponse({ status: 201, description: 'Ticket creado' })
    @ApiResponse({ status: 400, description: 'Datos inválidos' })
    create(@Body() createTicketDto: CreateTicketDto) {
        return this.ticketsService.create(createTicketDto);
    }

    @Patch(':id')
    @ApiOperation({ summary: 'Actualizar un ticket' })
    @ApiParam({ name: 'id', type: String, format: 'uuid' })
    @ApiResponse({ status: 200, description: 'Ticket actualizado' })
    @ApiResponse({ status: 404, description: 'Ticket no encontrado' })
    update(
        @Param('id', ParseUUIDPipe) id: string,
        @Body() updateTicketDto: UpdateTicketDto,
    ) {
        return this.ticketsService.update(
            id,
            updateTicketDto,
        );
    }

    @Delete(':id')
    @HttpCode(HttpStatus.NO_CONTENT)
    @ApiOperation({ summary: 'Eliminar un ticket' })
    @ApiParam({ name: 'id', type: String, format: 'uuid' })
    @ApiResponse({ status: 204, description: 'Ticket eliminado' })
    @ApiResponse({ status: 404, description: 'Ticket no encontrado' })
    async remove(
        @Param('id', ParseUUIDPipe) id: string,
    ): Promise<void> {

        await this.ticketsService.remove(id);

    }
}