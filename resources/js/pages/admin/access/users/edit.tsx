import { Form, Head, Link } from '@inertiajs/react';
import { ArrowLeft, ShieldCheck, UserCog, UsersRound } from 'lucide-react';
import StaffUserController from '@/actions/App/Http/Controllers/Admin/Access/StaffUserController';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { dashboard } from '@/routes';
import { index as rolesIndex } from '@/routes/roles';
import { index as staffUsersIndex } from '@/routes/staff-users';
import type { EditStaffUserPageProps } from '@/types';

export default function EditStaffUser({
    staffUser,
    roles,
    status,
}: EditStaffUserPageProps) {
    return (
        <>
            <Head title={`Edit ${staffUser.name}`} />

            <div className="flex flex-1 flex-col gap-6 overflow-x-auto p-4 md:p-6">
                <section className="overflow-hidden rounded-lg border bg-gradient-to-br from-emerald-50 via-background to-sky-50 shadow-sm dark:from-emerald-950/20 dark:via-background dark:to-sky-950/20">
                    <div className="grid gap-6 px-6 py-8 md:px-8 xl:grid-cols-[minmax(0,1fr)_320px]">
                        <div className="space-y-4">
                            <div className="space-y-3">
                                <h1 className="text-3xl font-semibold tracking-tight">
                                    Edit {staffUser.name}
                                </h1>
                                <p className="max-w-3xl text-sm leading-6 text-muted-foreground md:text-base">
                                    Assign one or more staff roles to control
                                    which protected admin modules this account
                                    can open. Leaving every role unchecked
                                    removes protected admin access.
                                </p>
                            </div>

                            <div className="flex flex-wrap gap-3">
                                <Button asChild variant="outline">
                                    <Link href={staffUsersIndex()} prefetch>
                                        <ArrowLeft />
                                        Back to staff users
                                    </Link>
                                </Button>
                                <Button asChild>
                                    <Link href={rolesIndex()} prefetch>
                                        Review role matrix
                                    </Link>
                                </Button>
                            </div>
                        </div>

                        <Card className="border-white/70 bg-white/85 py-0 shadow-sm dark:border-white/10 dark:bg-black/20">
                            <CardHeader>
                                <CardTitle>Account summary</CardTitle>
                                <CardDescription>
                                    Role changes apply on the next request.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-3 text-sm text-foreground/80">
                                <div className="rounded-lg border bg-muted/40 p-4">
                                    <p className="font-medium text-foreground">
                                        {staffUser.email}
                                    </p>
                                    <p className="mt-1 text-muted-foreground">
                                        {staffUser.emailVerifiedAt
                                            ? 'Email verified'
                                            : 'Email unverified'}
                                    </p>
                                </div>
                                <div className="rounded-lg border bg-muted/40 p-4">
                                    <p className="font-medium text-foreground">
                                        Current roles
                                    </p>
                                    <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-muted-foreground">
                                        {staffUser.roleNames.length > 0 ? (
                                            staffUser.roleNames.map(
                                                (roleName) => (
                                                    <span key={roleName}>
                                                        {roleName}
                                                    </span>
                                                ),
                                            )
                                        ) : (
                                            <span>No roles assigned</span>
                                        )}
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </section>

                {status ? (
                    <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900 dark:border-emerald-900/60 dark:bg-emerald-950/30 dark:text-emerald-100">
                        {status}
                    </div>
                ) : null}

                <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
                    <Card className="py-0">
                        <CardHeader>
                            <CardTitle>Assigned roles</CardTitle>
                            <CardDescription>
                                Select the roles that should govern this
                                account&apos;s admin access.
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Form
                                {...StaffUserController.update.form({
                                    staffUser: staffUser.id,
                                })}
                                options={{
                                    preserveScroll: true,
                                }}
                                className="space-y-6"
                            >
                                {({ errors, processing }) => (
                                    <>
                                        <div className="grid gap-4">
                                            {roles.map((role) => (
                                                <label
                                                    key={role.id}
                                                    htmlFor={`role-${role.id}`}
                                                    className="flex cursor-pointer items-start gap-4 rounded-lg border bg-muted/25 p-4 transition-colors hover:bg-muted/50"
                                                >
                                                    <input
                                                        id={`role-${role.id}`}
                                                        type="checkbox"
                                                        name="roles[]"
                                                        value={role.id}
                                                        defaultChecked={staffUser.roleIds.includes(
                                                            role.id,
                                                        )}
                                                        className="mt-1 size-4 rounded border-input text-primary focus:ring-2 focus:ring-ring/50"
                                                    />
                                                    <div className="space-y-2">
                                                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                                                            <span className="font-medium">
                                                                {role.name}
                                                            </span>
                                                            <span className="text-xs text-muted-foreground">
                                                                {
                                                                    role.permissionCount
                                                                }{' '}
                                                                permissions
                                                            </span>
                                                        </div>
                                                        <p className="text-sm leading-6 text-muted-foreground">
                                                            {role.description}
                                                        </p>
                                                    </div>
                                                </label>
                                            ))}
                                        </div>

                                        <InputError
                                            message={
                                                errors.roles ??
                                                errors['roles.0']
                                            }
                                        />

                                        <div className="flex items-center gap-3">
                                            <Button disabled={processing}>
                                                Save roles
                                            </Button>
                                            <Button asChild variant="outline">
                                                <Link
                                                    href={staffUsersIndex()}
                                                    prefetch
                                                >
                                                    Cancel
                                                </Link>
                                            </Button>
                                        </div>
                                    </>
                                )}
                            </Form>
                        </CardContent>
                    </Card>

                    <Card className="py-0">
                        <CardHeader>
                            <CardTitle>Access guidance</CardTitle>
                            <CardDescription>
                                The UI stays simple, but enforcement remains
                                server-side.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4 text-sm text-foreground/80">
                            <div className="rounded-lg border bg-muted/40 p-4">
                                <div className="mb-2 flex items-center gap-2 font-medium">
                                    <ShieldCheck className="size-4" />
                                    Gate-backed routes
                                </div>
                                Admin modules still validate permissions on the
                                backend before the Inertia response is rendered.
                            </div>

                            <div className="rounded-lg border bg-muted/40 p-4">
                                <div className="mb-2 flex items-center gap-2 font-medium">
                                    <UserCog className="size-4" />
                                    Seeded role model
                                </div>
                                This workflow only assigns the existing seeded
                                roles. Permission mapping remains read-only on
                                the roles reference page.
                            </div>

                            <div className="rounded-lg border bg-muted/40 p-4">
                                <div className="mb-2 flex items-center gap-2 font-medium">
                                    <UsersRound className="size-4" />
                                    Shared capability contract
                                </div>
                                Sidebar visibility and admin page capability
                                props now read from the same role-backed
                                contract without relaxing backend protection.
                            </div>

                            <Button
                                asChild
                                variant="outline"
                                className="w-full"
                            >
                                <Link href={dashboard()} prefetch>
                                    Return to dashboard
                                </Link>
                            </Button>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </>
    );
}

EditStaffUser.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: dashboard() },
        { title: 'Access', href: staffUsersIndex() },
        { title: 'Edit staff user', href: staffUsersIndex() },
    ],
};
