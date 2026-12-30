import { Form, usePage } from '@inertiajs/react';
import { Eye, EyeOff } from 'lucide-react';
import { type ReactNode, useState } from 'react';

import FormField from '@/components/FormField';
import {
    AlertDialog,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import AppLayout from '@/layouts/AppLayout';
import type { SharedProps } from '@/types';

export default function Edit() {
    return (
        <AppLayout title="Settings">
            <ProfileForm />
            <PasswordForm />
            <DeleteAccount />
        </AppLayout>
    );
}

function Section({ title, description, children }: { title: string; description: string; children: ReactNode }) {
    return (
        <Card>
            <CardHeader>
                <CardTitle>
                    <h2>{title}</h2>
                </CardTitle>
                <CardDescription>{description}</CardDescription>
            </CardHeader>
            <CardContent>{children}</CardContent>
        </Card>
    );
}

function ProfileForm() {
    const { user } = usePage<SharedProps>().props.auth;

    return (
        <Section title="Profile information" description="Changing your email means verifying the new address.">
            <Form
                action="/profile"
                method="patch"
                options={{ preserveScroll: true }}
                className="flex max-w-md flex-col items-start gap-4"
            >
                {({ errors, processing }) => (
                    <>
                        <FormField
                            label="Name"
                            name="name"
                            autoComplete="name"
                            defaultValue={user?.name}
                            required
                            error={errors.name}
                        />
                        <EmailField email={user?.email} error={errors.email} />
                        <Button type="submit" disabled={processing}>
                            Save
                        </Button>
                    </>
                )}
            </Form>
        </Section>
    );
}

function EmailField({ email, error }: { email?: string; error?: string }) {
    const [isVisible, setIsVisible] = useState(false);

    return (
        <FormField
            label="Email"
            name="email"
            type="email"
            autoComplete="username"
            defaultValue={email}
            required
            error={error}
            readOnly={!isVisible}
            className="pr-9 read-only:cursor-default read-only:text-muted-foreground read-only:[-webkit-text-security:disc]"
            action={
                <Button
                    type="button"
                    variant="ghost"
                    size="icon-xs"
                    aria-label={isVisible ? 'Hide email' : 'Show email'}
                    onClick={() => setIsVisible(!isVisible)}
                >
                    {isVisible ? <EyeOff /> : <Eye />}
                </Button>
            }
        />
    );
}

function PasswordForm() {
    return (
        <Section title="Update password" description="Changing your password logs you out on your other devices.">
            <Form
                action="/password"
                method="put"
                errorBag="updatePassword"
                options={{ preserveScroll: true }}
                resetOnSuccess
                resetOnError
                className="flex max-w-md flex-col items-start gap-4"
            >
                {({ errors, processing }) => (
                    <>
                        <FormField
                            label="Current password"
                            name="current_password"
                            type="password"
                            autoComplete="current-password"
                            required
                            error={errors.current_password}
                        />
                        <FormField
                            label="New password"
                            name="password"
                            type="password"
                            autoComplete="new-password"
                            required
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
                            Update password
                        </Button>
                    </>
                )}
            </Form>
        </Section>
    );
}

function DeleteAccount() {
    return (
        <Section title="Delete account" description="This permanently deletes your account and can't be undone.">
            <AlertDialog>
                <AlertDialogTrigger asChild>
                    <Button variant="destructive">Delete account</Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                    <Form
                        action="/profile"
                        method="delete"
                        errorBag="deleteAccount"
                        options={{ preserveScroll: true }}
                        resetOnError
                        className="contents"
                    >
                        {({ errors, processing }) => (
                            <>
                                <AlertDialogHeader>
                                    <AlertDialogTitle>Delete your account?</AlertDialogTitle>
                                    <AlertDialogDescription>
                                        This can&apos;t be undone. Enter your password to confirm.
                                    </AlertDialogDescription>
                                </AlertDialogHeader>
                                <FormField
                                    id="delete-account-password"
                                    label="Password"
                                    name="password"
                                    type="password"
                                    autoComplete="current-password"
                                    required
                                    error={errors.password}
                                />
                                <AlertDialogFooter>
                                    <AlertDialogCancel type="button">Cancel</AlertDialogCancel>
                                    <Button type="submit" variant="destructive" disabled={processing}>
                                        Delete account
                                    </Button>
                                </AlertDialogFooter>
                            </>
                        )}
                    </Form>
                </AlertDialogContent>
            </AlertDialog>
        </Section>
    );
}
