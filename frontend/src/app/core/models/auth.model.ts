export type UserRole = 'ADMIN' | 'AGENT' | 'USER';

export interface LoginRequest {
    tenant: string;
    email: string;
    password: string;
}

export interface User {
    id: string;
    name: string;
    email: string;
    role: UserRole;
}

export interface Tenant {
    id: string;
    name: string;
    slug: string;
}

export interface LoginResponse {
    access_token: string;
    token_type: string;
    user: User;
    tenant: Tenant;
}

export interface AuthProfile extends User {
    tenantId: string;
}