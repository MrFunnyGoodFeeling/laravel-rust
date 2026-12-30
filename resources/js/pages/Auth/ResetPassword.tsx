import { Form } from '@inertiajs/react';

import FormField from '@/components/FormField';
import { Button } from '@/components/ui/button';
import AuthLayout from '@/layouts/AuthLayout';

interface Props {
    token: string;
    email: string;
}

export default function ResetPassword({ token, email }: Props) {
    return (
        <AuthLayout title="Choose a new password">
            <Form
                action="/reset-password"
                method="post"
                resetOnError={['password', 'password_confirmation']}
                className="flex flex-col gap-4"
            >
                {({ errors, processing }) => (
                    <>
                        <input type="hidden" name="token" value={token} />
                        <FormField
                            label="Email"
                            name="email"
                            type="email"
                            autoComplete="username"
                            defaultValue={email}
                            readOnly
                            error={errors.email}
                        />
                        <FormField
                            label="New password"
                            name="password"
                            type="password"
                            autoComplete="new-password"
                            required
                            autoFocus
                            error={errors.password}
                        />
                        <FormField
                            label="Confirm new password"
                            name="password_confirmation"
                            type="password"
                            autoComplete="new-password"
                            required
                            error={errors.password_confirmation}
                        />
                        <Button type="submit" disabled={processing}>
                            Reset password
                        </Button>
                    </>
                )}
            </Form>
        </AuthLayout>
    );
}
