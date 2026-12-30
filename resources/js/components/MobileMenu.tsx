import { Link, usePage } from '@inertiajs/react';
import { Menu } from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { UserMenuItems } from '@/components/UserMenu';
import type { NavPage, User } from '@/types';

export default function MobileMenu({ pages, user }: { pages: NavPage[]; user: User }) {
    const path = usePage().url.split('?')[0];

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" aria-label="Menu" className="md:hidden">
                    <Menu className="size-5" />
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56 md:hidden">
                {pages.map(({ href, label, icon: Icon }) => (
                    <DropdownMenuItem key={href} asChild>
                        <Link href={href} aria-current={path === href ? 'page' : undefined}>
                            <Icon />
                            {label}
                        </Link>
                    </DropdownMenuItem>
                ))}
                <DropdownMenuSeparator />
                <DropdownMenuLabel className="truncate">{user.name}</DropdownMenuLabel>
                <UserMenuItems user={user} />
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
