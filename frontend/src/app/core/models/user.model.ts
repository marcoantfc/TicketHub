import type { UserRole } from './auth.model';

import type { PaginationMeta } from './ticket.model';

export interface ManagedUser {

    id: string;

    tenantId: string;

    name: string;

    email: string;

    role: UserRole;

    isActive: boolean;

    createdAt: string;

    updatedAt: string;

}

export interface UserFilters {

    page?: number;

    limit?: number;

    search?: string;

    role?: UserRole;

    status?: 'active' | 'inactive';

}

export interface PaginatedUsers {

    data: ManagedUser[];

    meta: PaginationMeta;

}

export interface CreateUser {

    name: string;

    email: string;

    password: string;

    role: UserRole;

}

export type UpdateUser = Partial<
    Omit<CreateUser, 'password'>
>;

export interface UserStats {

    total: number;

    active: number;

    inactive: number;

}

export const USER_ROLE_LABELS: Record<UserRole, string> = {

    ADMIN: 'Administrador',

    AGENT: 'Agente de soporte',

    USER: 'Colaborador',

};