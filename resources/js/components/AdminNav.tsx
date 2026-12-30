import { Link, usePage } from '@inertiajs/react';
import { ChevronDown, Users } from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import type { NavPage } from '@/types';

const pages: NavPage[] = [{ href: '/admin/users', label: 'Users', icon: Users }];

export default function AdminNav() {
    const path = usePage().url.split('?')[0];

    return (
        <nav aria-label="Admin" className="border-t">
            <div className="mx-auto flex max-w-7xl items-center justify-end gap-1 px-6 py-1.5">
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm">
                            Admin
                            <ChevronDown />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-48">
                        {pages.map(({ href, label, icon: Icon }) => (
                            <DropdownMenuItem key={href} asChild>
                                <Link href={href} aria-current={path === href ? 'page' : undefined}>
                                    <Icon />
                                    {label}
                                </Link>
                            </DropdownMenuItem>
                        ))}
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>
        </nav>
    );
}
