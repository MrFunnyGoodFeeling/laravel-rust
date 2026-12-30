import { Head, Link } from '@inertiajs/react';

import { Button } from '@/components/ui/button';

interface Props {
    error: {
        status: number;
        message: string;
    };
}

export default function Error({ error }: Props) {
    return (
        <main className="flex min-h-screen flex-col items-center justify-center gap-6 px-6">
            <Head title={error.message} />
            <div className="flex items-center gap-4">
                <span className="border-r pr-4 text-lg font-medium">{error.status}</span>
                <p className="text-sm text-muted-foreground">{error.message}</p>
            </div>
            <Button asChild variant="outline">
                <Link href="/">Go home</Link>
            </Button>
        </main>
    );
}
