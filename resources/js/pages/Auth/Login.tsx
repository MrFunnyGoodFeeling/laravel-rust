import { Form, Link } from '@inertiajs/react';

import FormField from '@/components/FormField';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import AuthLayout from '@/layouts/AuthLayout';

export default function Login() {
    return (
        <AuthLayout
            title="Log in"
            footer={
                <>
                    No account yet?
                    <Link href="/register" className="text-foreground underline underline-offset-4">
                        Register
                    </Link>
                </>
            }
        >
            <Form action="/login" method="post" resetOnError={['password']} className="flex flex-col gap-4">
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
                        <FormField
                            label="Password"
                            name="password"
                            type="password"
                            autoComplete="current-password"
                            required
                            error={errors.password}
                        />
                        <div className="flex items-center justify-between text-sm">
                            <Label>
                                <Checkbox name="remember" value="true" />
                                Remember me
                            </Label>
                            <Link href="/forgot-password" className="underline underline-offset-4">
                                Forgot password?
                            </Link>
                        </div>
                        <Button type="submit" disabled={processing}>
                            Log in
                        </Button>
                    </>
                )}
            </Form>
        </AuthLayout>
    );
}
