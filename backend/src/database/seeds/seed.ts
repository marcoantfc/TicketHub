import 'dotenv/config';

import { hash } from 'bcryptjs';

import dataSource from '../data-source.js';

import {
    Tenant,
} from '../../tenants/entities/tenant.entity.js';

import {
    User,
} from '../../users/entities/user.entity.js';

import {
    UserRole,
} from '../../users/enums/user-role.enum.js';

async function seed() {

    if (process.env.NODE_ENV !== 'development') {
        throw new Error(
            'Demo seeds are only allowed in development',
        );
    }

    const password = process.env.DEMO_PASSWORD;

    if (!password || password.length < 12) {
        throw new Error(
            'DEMO_PASSWORD must contain at least 12 characters',
        );
    }

    await dataSource.initialize();

    try {

        const tenantsRepository =
            dataSource.getRepository(Tenant);

        const usersRepository =
            dataSource.getRepository(User);

        const passwordHash = await hash(
            password,
            12,
        );

        const companies = [
            {
                name: 'Empresa A',
                slug: 'empresa-a',
            },
            {
                name: 'Empresa B',
                slug: 'empresa-b',
            },
        ];

        const roles = [
            {
                name: 'Administrador',
                username: 'admin',
                role: UserRole.ADMIN,
            },
            {
                name: 'Agente de soporte',
                username: 'agent',
                role: UserRole.AGENT,
            },
            {
                name: 'Usuario',
                username: 'user',
                role: UserRole.USER,
            },
        ];

        for (const company of companies) {

            let tenant =
                await tenantsRepository.findOneBy({
                    slug: company.slug,
                });

            if (!tenant) {

                tenant = await tenantsRepository.save(
                    tenantsRepository.create(company),
                );

            }

            for (const account of roles) {

                const email =
                    `${account.username}@${tenant.slug}.example`;

                const exists =
                    await usersRepository.findOneBy({
                        tenantId: tenant.id,
                        email,
                    });

                if (exists) {
                    continue;
                }

                const user = usersRepository.create({
                    tenantId: tenant.id,
                    name: account.name,
                    email,
                    passwordHash,
                    role: account.role,
                    isActive: true,
                });

                await usersRepository.save(user);

                console.log(`Created: ${email}`);

            }

        }

        console.log('Database seed completed.');

    } finally {

        await dataSource.destroy();

    }

}

seed().catch(error => {

    console.error(error);

    process.exitCode = 1;

});