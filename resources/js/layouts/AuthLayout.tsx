import { Head, Link, usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';

import Status from '@/components/Status';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import type { SharedProps } from '@/types';

interface Props {
    title: string;
    description?: string;
    footer?: ReactNode;
    children: ReactNode;
}

export default function AuthLayout({ title, description, footer, children }: Props) {
    const { name } = usePage<SharedProps>().props;

    return (
        <main className="flex min-h-screen flex-col items-center justify-center gap-6 bg-muted/40 p-6">
            <Head title={title} />

            <Link href="/" className="text-lg font-semibold">
                {name}
            </Link>

            <Card className="w-full max-w-sm">
                <CardHeader>
                    <CardTitle>
                        <h1>{title}</h1>
                    </CardTitle>
                    {description && <CardDescription>{description}</CardDescription>}
                </CardHeader>
                <CardContent className="flex flex-col gap-4">
                    <Status />
                    {children}
                </CardContent>
                {footer && <CardFooter className="gap-1 text-sm text-muted-foreground">{footer}</CardFooter>}
            </Card>
        </main>
    );
}
