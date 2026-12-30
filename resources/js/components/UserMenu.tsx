import { Link } from '@inertiajs/react';
import { ChevronDown, LogOut, Settings, Shield } from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import type { User } from '@/types';

export default function UserMenu({ user }: { user: User }) {
    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="hidden md:inline-flex">
                    {user.name}
                    <ChevronDown />
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
                <UserMenuItems user={user} />
            </DropdownMenuContent>
        </DropdownMenu>
    );
}

export function UserMenuItems({ user }: { user: User }) {
    return (
        <>
            <DropdownMenuItem asChild>
                <Link href="/settings">
                    <Settings />
                    Settings
                </Link>
            </DropdownMenuItem>
            {user.role === 'admin' && (
                <DropdownMenuItem asChild>
                    <Link href="/admin">
                        <Shield />
                        Admin
                    </Link>
                </DropdownMenuItem>
            )}
            <DropdownMenuItem asChild>
                <Link href="/logout" method="post" as="button" className="w-full">
                    <LogOut />
                    Log out
                </Link>
            </DropdownMenuItem>
        </>
    );
}
