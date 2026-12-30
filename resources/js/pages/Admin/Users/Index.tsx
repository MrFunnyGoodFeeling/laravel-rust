import { Form, Link, router, usePage } from '@inertiajs/react';

import RoleBadge from '@/components/RoleBadge';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { FieldError } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import AppLayout from '@/layouts/AppLayout';
import type { Paginated, Role, SharedProps, User } from '@/types';

interface Props {
    users: Paginated<User>;
    filters: { search: string | null; role: Role | null };
}

export default function Index({ users, filters }: Props) {
    const { auth, errors } = usePage<SharedProps>().props;

    return (
        <AppLayout title="Users">
            <Filters filters={filters} />
            <FieldError>{errors.role}</FieldError>

            <Card className="py-0">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead className="pl-4">Name</TableHead>
                            <TableHead>Email</TableHead>
                            <TableHead>Role</TableHead>
                            <TableHead>Registered</TableHead>
                            <TableHead>
                                <span className="sr-only">Actions</span>
                            </TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {users.data.map((user) => (
                            <UserRow key={user.id} user={user} isCurrentUser={user.id === auth.user?.id} />
                        ))}
                        {users.data.length === 0 && (
                            <TableRow>
                                <TableCell colSpan={5} className="h-24 text-center text-muted-foreground">
                                    No users found.
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </Card>

            <Pagination users={users} />
        </AppLayout>
    );
}

function Filters({ filters }: Pick<Props, 'filters'>) {
    function filterByRole(role: string) {
        router.get('/admin/users', {
            ...(filters.search && { search: filters.search }),
            ...(role !== 'all' && { role }),
        });
    }

    return (
        <div className="flex flex-wrap items-center gap-2">
            <Form action="/admin/users" method="get" className="flex items-center gap-2">
                {filters.role && <input type="hidden" name="role" value={filters.role} />}
                <Input
                    type="search"
                    name="search"
                    aria-label="Search by name or email"
                    placeholder="Search by name or email"
                    defaultValue={filters.search ?? ''}
                    className="w-64 bg-background"
                />
                <Button type="submit" variant="outline">
                    Search
                </Button>
            </Form>
            <Select value={filters.role ?? 'all'} onValueChange={filterByRole}>
                <SelectTrigger aria-label="Filter by role" className="bg-background">
                    <SelectValue />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="all">All roles</SelectItem>
                    <SelectItem value="guest">Guests</SelectItem>
                    <SelectItem value="member">Members</SelectItem>
                    <SelectItem value="admin">Admins</SelectItem>
                </SelectContent>
            </Select>
        </div>
    );
}

function UserRow({ user, isCurrentUser }: { user: User; isCurrentUser: boolean }) {
    return (
        <TableRow>
            <TableCell className="pl-4 font-medium">
                {user.name}
                {isCurrentUser && <span className="font-normal text-muted-foreground"> (you)</span>}
            </TableCell>
            <TableCell>{user.email}</TableCell>
            <TableCell>{isCurrentUser ? <RoleBadge role={user.role} /> : <RoleSelect user={user} />}</TableCell>
            <TableCell>{user.created_at.slice(0, 10)}</TableCell>
            <TableCell className="pr-4 text-right">{!isCurrentUser && <DeleteUser user={user} />}</TableCell>
        </TableRow>
    );
}

function RoleSelect({ user }: { user: User }) {
    const standardRole: Role = user.email_verified_at ? 'member' : 'guest';

    return (
        <Select
            value={user.role}
            onValueChange={(role) => router.patch(`/admin/users/${user.id}`, { role }, { preserveScroll: true })}
        >
            <SelectTrigger size="sm" aria-label={`Role for ${user.name}`} className="w-28 capitalize">
                <SelectValue />
            </SelectTrigger>
            <SelectContent>
                <SelectItem value={standardRole} className="capitalize">
                    {standardRole}
                </SelectItem>
                <SelectItem value="admin">Admin</SelectItem>
            </SelectContent>
        </Select>
    );
}

function DeleteUser({ user }: { user: User }) {
    return (
        <AlertDialog>
            <AlertDialogTrigger asChild>
                <Button variant="destructive" size="sm" aria-label={`Delete ${user.name}`}>
                    Delete
                </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>Delete {user.name}&apos;s account?</AlertDialogTitle>
                    <AlertDialogDescription>
                        This permanently deletes {user.email} and can&apos;t be undone.
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction
                        variant="destructive"
                        onClick={() => router.delete(`/admin/users/${user.id}`, { preserveScroll: true })}
                    >
                        Delete account
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
}

function Pagination({ users }: Pick<Props, 'users'>) {
    return (
        <nav aria-label="Pagination" className="flex items-center gap-2 text-sm">
            <span className="mr-auto text-muted-foreground">
                {users.total} {users.total === 1 ? 'user' : 'users'}, page {users.current_page} of {users.last_page}
            </span>
            {users.prev_page_url && (
                <Button asChild variant="outline" size="sm">
                    <Link href={users.prev_page_url}>Previous</Link>
                </Button>
            )}
            {users.next_page_url && (
                <Button asChild variant="outline" size="sm">
                    <Link href={users.next_page_url}>Next</Link>
                </Button>
            )}
        </nav>
    );
}
