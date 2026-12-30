import { Form, Link, usePage } from '@inertiajs/react';

import { Button } from '@/components/ui/button';
import AuthLayout from '@/layouts/AuthLayout';
import type { SharedProps } from '@/types';

export default function VerifyEmail() {
    const { auth } = usePage<SharedProps>().props;

    return (
        <AuthLayout
            title="Verify your email"
            description={`We've sent a verification link to ${auth.user?.email}. Open it to finish setting up your account.`}
            footer={
                <div className="flex w-full justify-between">
                    <Link href="/settings" className="underline underline-offset-4">
                        Change email
                    </Link>
                    <Link href="/logout" method="post" as="button" className="underline underline-offset-4">
                        Log out
                    </Link>
                </div>
            }
        >
            <Form action="/verify-email" method="post">
                {({ processing }) => (
                    <Button type="submit" disabled={processing} className="w-full">
                        Resend verification email
                    </Button>
                )}
            </Form>
        </AuthLayout>
    );
}
