import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    CreateDateColumn,
    UpdateDateColumn,
    DeleteDateColumn,
    Index,
    ManyToOne,
    JoinColumn,
} from 'typeorm';

import { TicketStatus } from '../enums/ticket-status.enum.js';
import { TicketPriority } from '../enums/ticket-priority.enum.js';

import { Tenant } from '../../tenants/entities/tenant.entity.js';
import { User } from '../../users/entities/user.entity.js';

@Entity('tickets')
@Index(['tenantId', 'status', 'priority'])
@Index(['tenantId', 'createdAt'])
@Index(['tenantId', 'createdBy'])
export class Ticket {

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
        name: 'created_by',
        type: 'uuid',
    })
    createdBy!: string;

    @ManyToOne(() => User, {
        nullable: false,
        onDelete: 'RESTRICT',
    })
    @JoinColumn([
        {
            name: 'tenant_id',
            referencedColumnName: 'tenantId',
        },
        {
            name: 'created_by',
            referencedColumnName: 'id',
        },
    ])
    creator!: User;

    @Column({
        type: 'varchar',
        length: 150,
    })
    title!: string;

    @Column({
        type: 'text',
    })
    description!: string;

    @Column({
        type: 'enum',
        enum: TicketStatus,
        enumName: 'ticket_status',
        default: TicketStatus.OPEN,
    })
    status!: TicketStatus;

    @Column({
        type: 'enum',
        enum: TicketPriority,
        enumName: 'ticket_priority',
        default: TicketPriority.MEDIUM,
    })
    priority!: TicketPriority;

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

    @DeleteDateColumn({
        name: 'deleted_at',
        type: 'timestamptz',
        nullable: true,
    })
    deletedAt!: Date | null;
}