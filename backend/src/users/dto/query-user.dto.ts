import { Type } from 'class-transformer';

import {
    IsOptional,
    IsString,
    IsEnum,
    IsInt,
    Min,
    Max,
    MaxLength,
} from 'class-validator';

import { ApiPropertyOptional } from '@nestjs/swagger';

import { UserRole } from '../enums/user-role.enum.js';

export class QueryUserDto {

    @ApiPropertyOptional({
        default: 1,
    })
    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(1)
    @Max(100000)
    page: number = 1;

    @ApiPropertyOptional({
        default: 10,
    })
    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(1)
    @Max(100)
    limit: number = 10;

    @ApiPropertyOptional({
        example: 'Juan',
    })
    @IsOptional()
    @IsString()
    @MaxLength(150)
    search?: string;

    @ApiPropertyOptional({
        enum: UserRole,
    })
    @IsOptional()
    @IsEnum(UserRole)
    role?: UserRole;

    @ApiPropertyOptional({
        enum: ['active', 'inactive'],
    })
    @IsOptional()
    @IsEnum(['active', 'inactive'])
    status?: 'active' | 'inactive';

}