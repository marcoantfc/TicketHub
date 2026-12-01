import { Module } from '@nestjs/common';

import {
    ConfigModule,
    ConfigService,
} from '@nestjs/config';

import { JwtModule } from '@nestjs/jwt';

import { UsersModule } from '../users/users.module.js';

import { TenantsModule } from '../tenants/tenants.module.js';

import { AuthController } from './auth.controller.js';

import { AuthService } from './auth.service.js';

import { RolesGuard } from './guards/roles.guard.js';

import {
    JwtAuthGuard,
} from './guards/jwt-auth.guard.js';

@Module({

    imports: [

        UsersModule,

        TenantsModule,

        JwtModule.registerAsync({

            imports: [ConfigModule],

            inject: [ConfigService],

            useFactory: (
                configService: ConfigService,
            ) => {

                const secret =
                    configService.getOrThrow<string>(
                        'JWT_SECRET',
                    );

                const expiresIn = Number(
                    configService.getOrThrow<string>(
                        'JWT_EXPIRES_IN',
                    ),
                );

                if (Buffer.byteLength(secret) < 32) {
                    throw new Error(
                        'JWT_SECRET must contain at least 32 bytes',
                    );
                }

                if (
                    !Number.isSafeInteger(expiresIn) ||
                    expiresIn <= 0
                ) {
                    throw new Error(
                        'Invalid JWT_EXPIRES_IN',
                    );
                }

                return {

                    secret,

                    signOptions: {
                        algorithm: 'HS256',
                        expiresIn,
                        issuer: 'tickethub',
                        audience: 'tickethub-api',
                    },

                    verifyOptions: {
                        algorithms: ['HS256'],
                        issuer: 'tickethub',
                        audience: 'tickethub-api',
                    },

                };
            },

        }),

    ],

    controllers: [
        AuthController,
    ],

    providers: [
        AuthService,
        JwtAuthGuard,
        RolesGuard,
    ],

    exports: [
        JwtModule,
        JwtAuthGuard,
        RolesGuard,
        UsersModule,
    ],

})
export class AuthModule {}