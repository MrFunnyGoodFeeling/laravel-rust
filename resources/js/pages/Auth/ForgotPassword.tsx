import { Form, Link } from '@inertiajs/react';

import FormField from '@/components/FormField';
import { Button } from '@/components/ui/button';
import AuthLayout from '@/layouts/AuthLayout';

export default function ForgotPassword() {
    return (
        <AuthLayout
            title="Forgot your password?"
            description="Enter your email and we'll send you a reset link."
            footer={
                <Link href="/login" className="text-foreground underline underline-offset-4">
                    Back to log in
                </Link>
            }
        >
            <Form action="/forgot-password" method="post" className="flex flex-col gap-4">
                {({ errors, processing }) => (
                    <>
                        <FormField
                            label="Email"
                            name="email"
                            type="email"
                            autoComplete="username"
                            required
                            autoFocus
                            error={errors.email}
                        />
                        <Button type="submit" disabled={processing}>
                            Send reset link
                        </Button>
                    </>
                )}
            </Form>
        </AuthLayout>
    );
}
