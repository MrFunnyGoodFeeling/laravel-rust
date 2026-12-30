import type { LucideIcon } from 'lucide-react';

export type Role = 'guest' | 'member' | 'admin';

export interface User {
    id: number;
    name: string;
    email: string;
    email_verified_at: string | null;
    role: Role;
    created_at: string;
    updated_at: string;
}

export interface NavPage {
    href: string;
    label: string;
    icon: LucideIcon;
}

export interface SharedProps {
    name: string;
    auth: { user: User | null };
    status: string | null;
    [key: string]: unknown;
}

export interface Paginated<T> {
    data: T[];
    total: number;
    current_page: number;
    last_page: number;
    prev_page_url: string | null;
    next_page_url: string | null;
}
