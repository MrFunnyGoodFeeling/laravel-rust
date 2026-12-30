import { usePage } from '@inertiajs/react';

import { Card, CardHeader, CardTitle } from '@/components/ui/card';
import AppLayout from '@/layouts/AppLayout';
import type { SharedProps } from '@/types';

export default function Dashboard() {
    const { user } = usePage<SharedProps>().props.auth;

    return (
        <AppLayout title="Dashboard">
            {user && (
                <Card>
                    <CardHeader>
                        <CardTitle>Welcome, {user.name}</CardTitle>
                    </CardHeader>
                </Card>
            )}
        </AppLayout>
    );
}
