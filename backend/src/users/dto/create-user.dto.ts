import {
    IsString,
    IsEmail,
    IsEnum,
    Length,
    Matches,
    MaxLength,
} from 'class-validator';

import { ApiProperty } from '@nestjs/swagger';

import { UserRole } from '../enums/user-role.enum.js';

export class CreateUserDto {

    @ApiProperty({
        example: 'Juan Pérez',
    })
    @IsString()
    @Length(3, 150)
    @Matches(/\S/)
    name!: string;

    @ApiProperty({
        example: 'juan@empresa-a.example',
    })
    @IsEmail()
    @MaxLength(255)
    email!: string;

    @ApiProperty({
        example: 'TemporaryPassword123!',
        writeOnly: true,
    })
    @IsString()
    @Length(12, 72)
    password!: string;

    @ApiProperty({
        enum: UserRole,
        example: UserRole.USER,
    })
    @IsEnum(UserRole)
    role!: UserRole;

}