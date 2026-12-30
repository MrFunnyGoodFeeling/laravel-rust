import { Form } from '@inertiajs/react';

import FormField from '@/components/FormField';
import { Button } from '@/components/ui/button';
import AuthLayout from '@/layouts/AuthLayout';

export default function ConfirmPassword() {
    return (
        <AuthLayout title="Confirm your password" description="Please confirm your password before continuing.">
            <Form action="/confirm-password" method="post" resetOnError className="flex flex-col gap-4">
                {({ errors, processing }) => (
                    <>
                        <FormField
                            label="Password"
                            name="password"
                            type="password"
                            autoComplete="current-password"
                            required
                            autoFocus
                            error={errors.password}
                        />
                        <Button type="submit" disabled={processing}>
                            Confirm
                        </Button>
                    </>
                )}
            </Form>
        </AuthLayout>
    );
}
