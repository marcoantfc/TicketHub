import {
    IsString,
    Length,
} from 'class-validator';

import { ApiProperty } from '@nestjs/swagger';

export class ResetPasswordDto {

    @ApiProperty({
        example: 'NewTemporaryPassword123!',
        writeOnly: true,
    })
    @IsString()
    @Length(12, 72)
    password!: string;

}