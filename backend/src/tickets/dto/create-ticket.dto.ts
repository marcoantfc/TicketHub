import {
    IsString,
    IsEnum,
    Length,
    Matches,
} from 'class-validator';

import { ApiProperty } from '@nestjs/swagger';

import { TicketPriority } from '../enums/ticket-priority.enum.js';

export class CreateTicketDto {

    @ApiProperty({
        example: 'Error de conexión a internet',
        minLength: 5,
        maxLength: 150,
    })
    @IsString()
    @Length(5, 150)
    @Matches(/\S/)
    title!: string;

    @ApiProperty({
        example: 'El equipo no tiene acceso a internet.',
        minLength: 10,
        maxLength: 2000,
    })
    @IsString()
    @Length(10, 2000)
    @Matches(/\S/)
    description!: string;

    @ApiProperty({
        enum: TicketPriority,
        example: TicketPriority.HIGH,
    })
    @IsEnum(TicketPriority)
    priority!: TicketPriority;
}