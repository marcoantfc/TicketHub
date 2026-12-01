import {
    IsEmail,
    IsString,
    Length,
    Matches,
} from 'class-validator';

import { ApiProperty } from '@nestjs/swagger';

export class LoginDto {

    @ApiProperty({
        example: 'empresa-a',
    })
    @IsString()
    @Length(2, 100)
    @Matches(/^[a-z0-9-]+$/)
    tenant!: string;

    @ApiProperty({
        example: 'admin@empresa-a.example',
    })
    @IsEmail()
    @Length(5, 255)
    email!: string;

    @ApiProperty({
        example: 'DemoPassword123!',
    })
    @IsString()
    @Length(8, 72)
    password!: string;
}