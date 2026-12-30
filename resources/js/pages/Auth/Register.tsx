import { Form, Link } from '@inertiajs/react';

import FormField from '@/components/FormField';
import { Button } from '@/components/ui/button';
import AuthLayout from '@/layouts/AuthLayout';

export default function Register() {
    return (
        <AuthLayout
            title="Create an account"
            footer={
                <>
                    Already have an account?
                    <Link href="/login" className="text-foreground underline underline-offset-4">
                        Log in
                    </Link>
                </>
            }
        >
            <Form
                action="/register"
                method="post"
                resetOnError={['password', 'password_confirmation']}
                className="flex flex-col gap-4"
            >
                {({ errors, processing }) => (
                    <>
                        <FormField
                            label="Name"
                            name="name"
                            autoComplete="name"
                            required
                            autoFocus
                            error={errors.name}
                        />
                        <FormField
                            label="Email"
                            name="email"
                            type="email"
                            autoComplete="username"
                            required
                            error={errors.email}
                        />
                        <FormField
                            label="Password"
                            name="password"
                            type="password"
                            autoComplete="new-password"
                            required
                            error={errors.password}
                        />
                        <FormField
                            label="Confirm password"
                            name="password_confirmation"
                            type="password"
                            autoComplete="new-password"
                            required
                            error={errors.password_confirmation}
                        />
                        <Button type="submit" disabled={processing}>
                            Create account
                        </Button>
                    </>
                )}
            </Form>
        </AuthLayout>
    );
}
