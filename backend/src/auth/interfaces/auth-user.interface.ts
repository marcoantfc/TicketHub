import { UserRole } from '../../users/enums/user-role.enum.js';

export interface AuthUser {

    id: string;

    tenantId: string;

    name: string;

    email: string;

    role: UserRole;
}