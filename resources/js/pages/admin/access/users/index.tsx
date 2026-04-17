import { Head, Link } from '@inertiajs/react';
import {
    ArrowRight,
    CheckCircle2,
    ShieldCheck,
    UserCog,
    UsersRound,
} from 'lucide-react';
import { AdminStatsCard, AdminStatsGrid } from '@/components/admin/stats-card';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { useAdminCapabilities } from '@/hooks/use-admin-capabilities';
import { dashboard } from '@/routes';
import { index as rolesIndex } from '@/routes/roles';
import {
    edit as staffUsersEdit,
    index as staffUsersIndex,
} from '@/routes/staff-users';
import type { StaffUserManagementPageProps } from '@/types';

export default function StaffUsersIndex({
    roles,
    staffUsers,
    counts,
}: StaffUserManagementPageProps) {
    const can = useAdminCapabilities();

    return (
        <>
            <Head title="Staff Users" />

            <div className="flex flex-1 flex-col gap-6 overflow-x-auto p-4 md:p-6">
                <section className="overflow-hidden rounded-lg border bg-gradient-to-br from-sky-50 via-background to-emerald-50 shadow-sm dark:from-sky-950/20 dark:via-background dark:to-emerald-950/20">
                    <div className="grid gap-6 px-6 py-8 md:px-8">
                        <div className="space-y-4">
                            <div className="space-y-3">
                                <h1 className="text-3xl font-semibold tracking-tight">
                                    Staff users
                                </h1>
                                <p className="max-w-3xl text-sm leading-6 text-muted-foreground md:text-base">
                                    Manage authenticated accounts and keep their
                                    access aligned to the seeded church staff
                                    role model. Accounts without assigned roles
                                    stay signed in, but they cannot open
                                    protected admin modules.
                                </p>
                            </div>

                            <div className="flex flex-wrap gap-3">
                                <Button asChild>
                                    <Link href={rolesIndex()} prefetch>
                                        Review role blueprint
                                        <ArrowRight />
                                    </Link>
                                </Button>
                                <Button asChild variant="outline">
                                    <Link href={dashboard()} prefetch>
                                        Return to dashboard
                                    </Link>
                                </Button>
                            </div>
                        </div>
                    </div>
                </section>

                <AdminStatsGrid className="md:grid-cols-3 xl:grid-cols-3">
                    <AdminStatsCard
                        title="Staff accounts"
                        value={counts.staffUsers}
                        status={counts.staffUsers > 0 ? 'within' : 'unknown'}
                        range={counts.staffUsers > 0 ? 'Accounts active' : 'Add staff'}
                        icon={UsersRound}
                    />
                    <AdminStatsCard
                        title="Assignable roles"
                        value={counts.roles}
                        status={counts.roles > 0 ? 'within' : 'unknown'}
                        range={counts.roles > 0 ? 'RBAC seeded' : 'Review roles'}
                        icon={UserCog}
                    />
                    <AdminStatsCard
                        title="Active role assignments"
                        value={counts.roleAssignments}
                        status={counts.roleAssignments > 0 ? 'within' : 'observe'}
                        range={`${counts.roleAssignments} assignments`}
                        icon={ShieldCheck}
                    />
                </AdminStatsGrid>

                <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
                    <Card className="py-0">
                        <CardHeader>
                            <CardTitle>Staff roster</CardTitle>
                            <CardDescription>
                                Review assigned roles and open the simple edit
                                workflow for each account.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="grid gap-4">
                            {staffUsers.map((staffUser) => (
                                <div
                                    key={staffUser.id}
                                    className="rounded-lg border bg-muted/25 p-4"
                                >
                                    <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                                        <div className="space-y-3">
                                            <div className="flex items-center gap-3">
                                                <div className="flex size-10 items-center justify-center rounded-lg bg-background shadow-sm">
                                                    <UsersRound className="size-5 text-muted-foreground" />
                                                </div>
                                                <div>
                                                    <h2 className="font-semibold">
                                                        {staffUser.name}
                                                    </h2>
                                                    <p className="text-sm text-muted-foreground">
                                                        {staffUser.email}
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm text-muted-foreground">
                                                {staffUser.roleNames.length >
                                                0 ? (
                                                    staffUser.roleNames.map(
                                                        (roleName) => (
                                                            <span
                                                                key={`${staffUser.id}-${roleName}`}
                                                            >
                                                                {roleName}
                                                            </span>
                                                        ),
                                                    )
                                                ) : (
                                                    <span>
                                                        No roles assigned
                                                    </span>
                                                )}
                                            </div>

                                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                                <CheckCircle2 className="size-4" />
                                                {staffUser.emailVerifiedAt
                                                    ? 'Email verified'
                                                    : 'Email unverified'}
                                            </div>
                                        </div>

                                        {can.manageStaffUsers ? (
                                            <Button asChild variant="outline">
                                                <Link
                                                    href={staffUsersEdit({
                                                        staffUser: staffUser.id,
                                                    })}
                                                    prefetch
                                                >
                                                    Edit roles
                                                    <ArrowRight />
                                                </Link>
                                            </Button>
                                        ) : (
                                            <div className="rounded-lg border bg-background px-4 py-3 text-sm text-muted-foreground">
                                                Review only
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </CardContent>
                    </Card>

                    <Card className="py-0">
                        <CardHeader>
                            <CardTitle>Available roles</CardTitle>
                            <CardDescription>
                                These are the assignable staff roles currently
                                available in the RBAC baseline.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4 text-sm">
                            {roles.map((role) => (
                                <div
                                    key={role.id}
                                    className="rounded-lg border bg-muted/40 p-4"
                                >
                                    <div className="mb-2 flex items-center gap-2 font-medium">
                                        <UserCog className="size-4" />
                                        {role.name}
                                    </div>
                                    <p className="text-muted-foreground">
                                        {role.description}
                                    </p>
                                    <p className="mt-3 text-xs tracking-[0.18em] text-muted-foreground uppercase">
                                        {role.permissionCount} permissions
                                    </p>
                                </div>
                            ))}

                            <div className="rounded-lg border bg-sky-50 p-4 text-foreground/80 dark:bg-sky-950/20">
                                <div className="mb-2 flex items-center gap-2 font-medium">
                                    <ShieldCheck className="size-4" />
                                    Capability note
                                </div>
                                Removing every role from an account immediately
                                removes access to protected admin modules on the
                                next request.
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </>
    );
}

StaffUsersIndex.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: dashboard() },
        { title: 'Access', href: staffUsersIndex() },
    ],
};
