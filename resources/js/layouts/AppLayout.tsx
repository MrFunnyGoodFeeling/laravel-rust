import { Head, Link, usePage } from '@inertiajs/react';
import { LayoutDashboard } from 'lucide-react';
import type { ReactNode } from 'react';

import AdminNav from '@/components/AdminNav';
import MobileMenu from '@/components/MobileMenu';
import Status from '@/components/Status';
import { Button } from '@/components/ui/button';
import UserAvatar from '@/components/UserAvatar';
import UserMenu from '@/components/UserMenu';
import type { NavPage, SharedProps } from '@/types';

const pages: NavPage[] = [{ href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard }];

interface Props {
    title: string;
    children: ReactNode;
}

export default function AppLayout({ title, children }: Props) {
    const { props, url } = usePage<SharedProps>();
    const { name, auth } = props;
    const isAdminPage = /^\/admin(?=[/?]|$)/.test(url);

    return (
        <div className="min-h-screen bg-muted/40">
            <Head title={title} />

            <header className="border-b bg-background">
                <nav className="mx-auto flex max-w-7xl items-center gap-1 px-6 py-3">
                    <Link href="/" className="mr-4 font-semibold">
                        {name}
                    </Link>
                    <div className="hidden items-center gap-1 md:flex">
                        {pages.map(({ href, label }) => (
                            <NavLink key={href} href={href}>
                                {label}
                            </NavLink>
                        ))}
                    </div>
                    {auth.user && (
                        <div className="ml-auto flex items-center gap-1">
                            <UserAvatar user={auth.user} />
                            <UserMenu user={auth.user} />
                            <MobileMenu pages={pages} user={auth.user} />
                        </div>
                    )}
                </nav>
                {isAdminPage && <AdminNav />}
            </header>

            <main className="mx-auto flex max-w-7xl flex-col gap-6 px-6 py-10">
                <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
                <Status />
                {children}
            </main>
        </div>
    );
}

function NavLink({ href, children }: { href: string; children: ReactNode }) {
    const isCurrent = usePage().url.split('?')[0] === href;

    return (
        <Button asChild variant={isCurrent ? 'secondary' : 'ghost'}>
            <Link href={href} aria-current={isCurrent ? 'page' : undefined}>
                {children}
            </Link>
        </Button>
    );
}
