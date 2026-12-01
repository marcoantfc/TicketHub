import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    ManyToOne,
    JoinColumn,
    CreateDateColumn,
    UpdateDateColumn,
    Index,
} from 'typeorm';

import { Tenant } from '../../tenants/entities/tenant.entity.js';

import { UserRole } from '../enums/user-role.enum.js';

@Entity('users')
@Index(['tenantId', 'email'], { unique: true })
@Index(['tenantId', 'id'], { unique: true })
export class User {

    @PrimaryGeneratedColumn('uuid')
    id!: string;

    @Column({
        name: 'tenant_id',
        type: 'uuid',
    })
    tenantId!: string;

    @ManyToOne(() => Tenant, {
        nullable: false,
        onDelete: 'RESTRICT',
    })
    @JoinColumn({
        name: 'tenant_id',
    })
    tenant!: Tenant;

    @Column({
        type: 'varchar',
        length: 150,
    })
    name!: string;

    @Column({
        type: 'varchar',
        length: 255,
    })
    email!: string;

    @Column({
        name: 'password_hash',
        type: 'varchar',
        length: 255,
        select: false,
    })
    passwordHash!: string;

    @Column({
        type: 'enum',
        enum: UserRole,
        enumName: 'user_role',
        default: UserRole.USER,
    })
    role!: UserRole;

    @Column({
        name: 'is_active',
        default: true,
    })
    isActive!: boolean;

    @CreateDateColumn({
        name: 'created_at',
        type: 'timestamptz',
    })
    createdAt!: Date;

    @UpdateDateColumn({
        name: 'updated_at',
        type: 'timestamptz',
    })
    updatedAt!: Date;
}