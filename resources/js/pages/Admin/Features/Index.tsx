import { Code, KeyRound, type LucideIcon, Settings, ShieldCheck, Users } from 'lucide-react';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import AppLayout from '@/layouts/AppLayout';

const groups: { title: string; icon: LucideIcon; features: string[] }[] = [
    {
        title: 'Authentication',
        icon: KeyRound,
        features: [
            'Registration, login and logout',
            '"Remember me" sessions',
            'Password reset by email',
            'Email verification',
            'Password confirmation page',
        ],
    },
    {
        title: 'Account settings',
        icon: Settings,
        features: ['Update name and email', 'Verify again after an email change', 'Change password', 'Delete account'],
    },
    {
        title: 'User administration',
        icon: Users,
        features: [
            'Guest, member and admin roles',
            'First registered user becomes an admin',
            'Search and filter users',
            'Change roles and delete users',
        ],
    },
    {
        title: 'Security',
        icon: ShieldCheck,
        features: [
            'Rate-limited login, registration and email links',
            'Policy-based authorization',
            'Encrypted browser history',
            'Protection against removing the last admin',
        ],
    },
    {
        title: 'Developer experience',
        icon: Code,
        features: [
            'Inertia, React, TypeScript and Tailwind',
            'shadcn/ui components',
            'Dark mode that follows the system',
            'Optional server-side rendering',
            'Database-backed queue, cache and sessions',
            'Feature tests and a GitHub Actions workflow',
        ],
    },
];

export default function Index() {
    return (
        <AppLayout title="Admin">
            <p className="text-muted-foreground">Everything included in this starter kit.</p>
            <div className="grid gap-4 md:grid-cols-2">
                {groups.map(({ title, icon: Icon, features }) => (
                    <Card key={title}>
                        <CardHeader>
                            <CardTitle>
                                <h2 className="flex items-center gap-2">
                                    <Icon className="size-4" aria-hidden />
                                    {title}
                                </h2>
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <ul className="list-disc space-y-1 pl-4 text-muted-foreground">
                                {features.map((feature) => (
                                    <li key={feature}>{feature}</li>
                                ))}
                            </ul>
                        </CardContent>
                    </Card>
                ))}
            </div>
        </AppLayout>
    );
}
