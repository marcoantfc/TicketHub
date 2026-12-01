import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Tenant } from './entities/tenant.entity.js';

@Module({

    imports: [
        TypeOrmModule.forFeature([Tenant]),
    ],

    exports: [
        TypeOrmModule,
    ],

})
export class TenantsModule {}