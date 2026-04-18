import { Head, Link } from '@inertiajs/react';
import type { ColumnDef } from '@tanstack/react-table';
import { ArrowRight, LockKeyhole } from 'lucide-react';
import { useMemo } from 'react';
import { AdminRecordsDataTable } from '@/components/shadcn-studio/data-table/admin-records-data-table';
import { Badge } from '@/components/ui/badge';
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
import type { AccessBlueprintPageProps, AccessRoleSummary } from '@/types';

export default function RolesIndex({
    roles,
    permissionGroups,
}: AccessBlueprintPageProps) {
    const columns = useMemo<ColumnDef<AccessRoleSummary>[]>(
        () => [
            {
                accessorKey: 'name',
                header: 'Role',
                cell: ({ row }) => (
                    <div className="min-w-56">
                        <div className="font-medium">{row.original.name}</div>
                        <div className="text-sm leading-6 text-muted-foreground">
                            {row.original.description}
                        </div>
                    </div>
                ),
            },
            {
                accessorKey: 'permissions',
                header: 'Permissions',
                cell: ({ row }) => (
                    <div className="flex max-w-xl flex-wrap gap-2">
                        {row.original.permissions.map((permission) => (
                            <Badge key={permission} variant="secondary">
                                {permission}
                            </Badge>
                        ))}
                    </div>
                ),
            },
        ],
        [],
    );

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
                    <Card>
                        <CardHeader>
                            <CardTitle>Seeded roles</CardTitle>
                            <CardDescription>
                                The role matrix stays intentionally compact for
                                the first pass.
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <AdminRecordsDataTable
                                data={roles}
                                columns={columns}
                                searchPlaceholder="Search roles..."
                                emptyMessage="No roles found."
                                globalFilterFn={(row, _columnId, filterValue) =>
                                    [
                                        row.original.name,
                                        row.original.description,
                                        ...row.original.permissions,
                                    ]
                                        .filter(Boolean)
                                        .join(' ')
                                        .toLowerCase()
                                        .includes(
                                            String(filterValue).toLowerCase(),
                                        )
                                }
                            />
                        </CardContent>
                    </Card>

                    <Card>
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
