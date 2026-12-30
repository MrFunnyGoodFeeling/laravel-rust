import { usePage } from '@inertiajs/react';

import { Alert, AlertDescription } from '@/components/ui/alert';
import type { SharedProps } from '@/types';

export default function Status() {
    const { status } = usePage<SharedProps>().props;

    if (!status) {
        return null;
    }

    return (
        <Alert role="status">
            <AlertDescription>{status}</AlertDescription>
        </Alert>
    );
}
