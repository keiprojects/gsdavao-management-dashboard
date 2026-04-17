import { Head, Link } from '@inertiajs/react';
import { ArrowRight, LockKeyhole } from 'lucide-react';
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
import type { AccessBlueprintPageProps } from '@/types';

export default function RolesIndex({
    roles,
    permissionGroups,
}: AccessBlueprintPageProps) {
    return (
        <>
            <Head title="Roles" />

            <div className="flex flex-1 flex-col gap-6 overflow-x-auto p-4 md:p-6">
                <section className="overflow-hidden rounded-lg border bg-gradient-to-br from-amber-50 via-background to-sky-50 shadow-sm dark:from-amber-950/20 dark:via-background dark:to-sky-950/20">
                    <div className="grid gap-6 px-6 py-8 md:px-8">
                        <div className="space-y-4">
                            <div className="space-y-3">
                                <h1 className="text-3xl font-semibold tracking-tight">
                                    Roles and permissions
                                </h1>
                                <p className="max-w-3xl text-sm leading-6 text-muted-foreground md:text-base">
                                    The access model now has a defined set of
                                    staff roles and module permissions. These
                                    definitions seed the database and back the
                                    gates that protect each admin module
                                    entrypoint.
                                </p>
                            </div>

                            <div className="flex flex-wrap gap-3">
                                <Button asChild>
                                    <Link href={staffUsersIndex()} prefetch>
                                        Manage staff users
                                    </Link>
                                </Button>
                                <Button asChild variant="outline">
                                    <Link href={dashboard()} prefetch>
                                        Return to dashboard
                                        <ArrowRight />
                                    </Link>
                                </Button>
                            </div>
                        </div>
                    </div>
                </section>

                <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
                    <Card className="py-0">
                        <CardHeader>
                            <CardTitle>Seeded roles</CardTitle>
                            <CardDescription>
                                The role matrix stays intentionally compact for
                                the first pass.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="grid gap-4 md:grid-cols-2">
                            {roles.map((role) => (
                                <div
                                    key={role.name}
                                    className="rounded-lg border bg-muted/25 p-4"
                                >
                                    <h2 className="font-semibold">
                                        {role.name}
                                    </h2>
                                    <p className="mt-2 text-sm leading-6 text-muted-foreground">
                                        {role.description}
                                    </p>
                                    <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-sm text-muted-foreground">
                                        {role.permissions.map((permission) => (
                                            <span
                                                key={`${role.name}-${permission}`}
                                            >
                                                {permission}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </CardContent>
                    </Card>

                    <Card className="py-0">
                        <CardHeader>
                            <CardTitle>Module permissions</CardTitle>
                            <CardDescription>
                                Permissions are grouped by the admin module they
                                protect.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {permissionGroups.map((group) => (
                                <div
                                    key={group.module}
                                    className="rounded-lg border bg-muted/25 p-4"
                                >
                                    <div className="mb-3 flex items-center gap-2">
                                        <LockKeyhole className="size-4 text-muted-foreground" />
                                        <h2 className="font-semibold">
                                            {group.module}
                                        </h2>
                                    </div>
                                    <div className="space-y-3">
                                        {group.permissions.map((permission) => (
                                            <div
                                                key={permission.name}
                                                className="rounded-lg border bg-background p-3"
                                            >
                                                <p className="font-medium">
                                                    {permission.label}
                                                </p>
                                                <p className="mt-1 text-sm leading-6 text-muted-foreground">
                                                    {permission.description}
                                                </p>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </CardContent>
                    </Card>
                </div>
            </div>
        </>
    );
}

RolesIndex.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: dashboard() },
        { title: 'Access', href: staffUsersIndex() },
        { title: 'Roles', href: rolesIndex() },
    ],
};
