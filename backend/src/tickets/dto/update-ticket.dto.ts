import {
    ApiPropertyOptional,
    PartialType,
} from '@nestjs/swagger';

import {
    IsEnum,
    ValidateIf,
} from 'class-validator';

import { CreateTicketDto } from './create-ticket.dto.js';
import { TicketStatus } from '../enums/ticket-status.enum.js';

export class UpdateTicketDto extends PartialType(
    CreateTicketDto,
    { skipNullProperties: false },
) {

    @ApiPropertyOptional({
        enum: TicketStatus,
        example: TicketStatus.IN_PROGRESS,
    })
    @ValidateIf((_object, value) => value !== undefined)
    @IsEnum(TicketStatus)
    status?: TicketStatus;
}