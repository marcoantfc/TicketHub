import {
    Controller,
    Get,
    Post,
    Patch,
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
    ApiBearerAuth,
    ApiOperation,
} from '@nestjs/swagger';

import { UsersService } from './users.service.js';

import { CreateUserDto } from './dto/create-user.dto.js';
import { UpdateUserDto } from './dto/update-user.dto.js';
import { QueryUserDto } from './dto/query-user.dto.js';

import {
    UpdateUserStatusDto,
} from './dto/update-user-status.dto.js';

import {
    ResetPasswordDto,
} from './dto/reset-password.dto.js';

import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';

import { Roles } from '../auth/decorators/roles.decorator.js';

import {
    CurrentUser,
} from '../auth/decorators/current-user.decorator.js';

import type {
    AuthUser,
} from '../auth/interfaces/auth-user.interface.js';

import { UserRole } from './enums/user-role.enum.js';

@ApiTags('Users')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('api/users')
export class UsersController {

    constructor(

        private readonly usersService: UsersService,

    ) {}

    @Get()
    @Roles(UserRole.ADMIN, UserRole.AGENT)
    @ApiOperation({
        summary: 'Listar usuarios de la empresa',
    })
    findAll(
        @CurrentUser() actor: AuthUser,
        @Query() filters: QueryUserDto,
    ) {

        return this.usersService.findAll(
            actor,
            filters,
        );

    }

    @Get('stats')
    @Roles(UserRole.ADMIN, UserRole.AGENT)
    @ApiOperation({
        summary: 'Consultar indicadores de usuarios',
    })
    getStats(
        @CurrentUser() actor: AuthUser,
    ) {

        return this.usersService.getStats(actor);

    }

    @Get(':id')
    @Roles(UserRole.ADMIN, UserRole.AGENT)
    @ApiOperation({
        summary: 'Consultar usuario',
    })
    findOne(
        @Param('id', ParseUUIDPipe) id: string,
        @CurrentUser() actor: AuthUser,
    ) {

        return this.usersService.findOne(
            id,
            actor,
        );

    }

    @Post()
    @Roles(UserRole.ADMIN)
    @ApiOperation({
        summary: 'Registrar usuario',
    })
    create(
        @Body() dto: CreateUserDto,
        @CurrentUser() actor: AuthUser,
    ) {

        return this.usersService.create(
            dto,
            actor,
        );

    }

    @Patch(':id')
    @Roles(UserRole.ADMIN)
    @ApiOperation({
        summary: 'Actualizar usuario',
    })
    update(
        @Param('id', ParseUUIDPipe) id: string,
        @Body() dto: UpdateUserDto,
        @CurrentUser() actor: AuthUser,
    ) {

        return this.usersService.update(
            id,
            dto,
            actor,
        );

    }

    @Patch(':id/status')
    @Roles(UserRole.ADMIN)
    @ApiOperation({
        summary: 'Activar o desactivar usuario',
    })
    setStatus(
        @Param('id', ParseUUIDPipe) id: string,
        @Body() dto: UpdateUserStatusDto,
        @CurrentUser() actor: AuthUser,
    ) {

        return this.usersService.setStatus(
            id,
            dto.isActive,
            actor,
        );

    }

    @Patch(':id/password')
    @Roles(UserRole.ADMIN)
    @HttpCode(HttpStatus.NO_CONTENT)
    @ApiOperation({
        summary: 'Restablecer contraseña',
    })
    async resetPassword(
        @Param('id', ParseUUIDPipe) id: string,
        @Body() dto: ResetPasswordDto,
        @CurrentUser() actor: AuthUser,
    ): Promise<void> {

        await this.usersService.resetPassword(
            id,
            dto.password,
            actor,
        );

    }

}