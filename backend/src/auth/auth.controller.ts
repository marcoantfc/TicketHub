import {
    Controller,
    Post,
    Get,
    Body,
    UseGuards,
    HttpCode,
    HttpStatus,
} from '@nestjs/common';

import {
    ApiTags,
    ApiOperation,
    ApiBearerAuth,
} from '@nestjs/swagger';

import { AuthService } from './auth.service.js';
import { LoginDto } from './dto/login.dto.js';

import {
    JwtAuthGuard,
} from './guards/jwt-auth.guard.js';

import {
    CurrentUser,
} from './decorators/current-user.decorator.js';

import type {
    AuthUser,
} from './interfaces/auth-user.interface.js';

@ApiTags('Authentication')
@Controller('api/auth')
export class AuthController {

    constructor(

        private readonly authService: AuthService,

    ) {}

    @Post('login')
    @HttpCode(HttpStatus.OK)
    @ApiOperation({
        summary: 'Iniciar sesión',
    })
    login(@Body() loginDto: LoginDto) {

        return this.authService.login(loginDto);

    }

    @Get('me')
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth()
    @ApiOperation({
        summary: 'Consultar usuario autenticado',
    })
    getProfile(
        @CurrentUser() user: AuthUser,
    ) {

        return user;

    }
}