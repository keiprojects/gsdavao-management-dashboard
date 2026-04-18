import { Head, Link } from '@inertiajs/react';
import type { ColumnDef } from '@tanstack/react-table';
import {
    ArrowRight,
    CalendarClock,
    Network,
    Plus,
    UserRoundCheck,
    Users,
} from 'lucide-react';
import { useMemo } from 'react';
import { AdminStatsCard, AdminStatsGrid } from '@/components/admin/stats-card';
import { AdminRecordsDataTable } from '@/components/shadcn-studio/data-table/admin-records-data-table';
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
import {
    create as ministriesCreate,
    index as ministriesIndex,
    show as ministriesShow,
} from '@/routes/ministries';
import type { MinistriesIndexPageProps, MinistryListItem } from '@/types';

export default function MinistriesIndex({
    ministries,
    counts,
}: MinistriesIndexPageProps) {
    const can = useAdminCapabilities();
    const columns = useMemo<ColumnDef<MinistryListItem>[]>(
        () => [
            {
                accessorKey: 'name',
                header: 'Ministry',
                cell: ({ row }) => (
                    <div className="min-w-56">
                        <Link
                            href={ministriesShow({
                                ministry: row.original.id,
                            })}
                            prefetch
                            className="font-medium text-foreground underline-offset-4 hover:underline"
                        >
                            {row.original.name}
                        </Link>
                        <div className="text-sm text-muted-foreground">
                            {row.original.leaderName ?? 'No leader recorded'}
                        </div>
                    </div>
                ),
            },
            {
                accessorKey: 'statusLabel',
                header: 'Status',
            },
            {
                accessorKey: 'memberCount',
                header: 'Roster',
                cell: ({ row }) => (
                    <div className="font-medium">
                        {row.original.memberCount} members
                    </div>
                ),
            },
            {
                accessorKey: 'eventCount',
                header: 'Events',
                cell: ({ row }) => (
                    <div className="text-muted-foreground">
                        {row.original.eventCount} events
                    </div>
                ),
            },
            {
                accessorKey: 'assignmentCount',
                header: 'Assignments',
                cell: ({ row }) => (
                    <div className="text-muted-foreground">
                        {row.original.assignmentCount} scheduled
                    </div>
                ),
            },
            {
                id: 'actions',
                header: () => <div className="text-right">Actions</div>,
                cell: ({ row }) => (
                    <div className="flex justify-end">
                        <Button asChild variant="outline" size="sm">
                            <Link
                                href={ministriesShow({
                                    ministry: row.original.id,
                                })}
                                prefetch
                            >
                                View
                                <ArrowRight />
                            </Link>
                        </Button>
                    </div>
                ),
            },
        ],
        [],
    );

    return (
        <>
            <Head title="Ministries" />

            <div className="flex flex-1 flex-col gap-6 overflow-x-auto p-4 md:p-6">
                <section className="overflow-hidden rounded-lg border bg-gradient-to-br from-emerald-50 via-background to-sky-50 shadow-sm dark:from-emerald-950/20 dark:via-background dark:to-sky-950/20">
                    <div className="grid gap-6 px-6 py-8 md:px-8">
                        <div className="space-y-4">
                            <div className="space-y-3">
                                <h1 className="text-3xl font-semibold tracking-tight">
                                    Ministries
                                </h1>
                                <p className="max-w-3xl text-sm leading-6 text-muted-foreground md:text-base">
                                    Manage ministry teams, roster membership,
                                    event ownership, and volunteer scheduling
                                    readiness.
                                </p>
                            </div>

                            <div className="flex flex-wrap gap-3">
                                {can.manageMinistries ? (
                                    <Button asChild>
                                        <Link
                                            href={ministriesCreate()}
                                            prefetch
                                        >
                                            <Plus />
                                            Add ministry
                                        </Link>
                                    </Button>
                                ) : null}
                                <Button asChild variant="outline">
                                    <Link href={dashboard()} prefetch>
                                        Return to dashboard
                                    </Link>
                                </Button>
                            </div>
                        </div>
                    </div>
                </section>

                <AdminStatsGrid className="md:grid-cols-4 xl:grid-cols-4">
                    <AdminStatsCard
                        title="Ministries"
                        value={counts.ministries}
                        status={counts.ministries > 0 ? 'within' : 'unknown'}
                        range={
                            counts.ministries > 0
                                ? 'Teams available'
                                : 'Add teams'
                        }
                        icon={Network}
                    />
                    <AdminStatsCard
                        title="Active"
                        value={counts.activeMinistries}
                        status={
                            counts.activeMinistries > 0 ? 'within' : 'observe'
                        }
                        range={`${counts.activeMinistries} active teams`}
                        icon={UserRoundCheck}
                    />
                    <AdminStatsCard
                        title="Rostered members"
                        value={counts.ministryMembers}
                        status={
                            counts.ministryMembers > 0 ? 'within' : 'observe'
                        }
                        range="Unique members"
                        icon={Users}
                    />
                    <AdminStatsCard
                        title="Scheduled"
                        value={counts.scheduledAssignments}
                        status={
                            counts.scheduledAssignments > 0
                                ? 'within'
                                : 'observe'
                        }
                        range="Volunteer assignments"
                        icon={CalendarClock}
                    />
                </AdminStatsGrid>

                <Card>
                    <CardHeader>
                        <CardTitle>Ministry teams</CardTitle>
                        <CardDescription>
                            Teams sorted by name with roster and assignment
                            counts.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <AdminRecordsDataTable
                            data={ministries}
                            columns={columns}
                            searchPlaceholder="Search ministries..."
                            emptyMessage={
                                can.manageMinistries
                                    ? 'No ministries found. Add a ministry to begin roster planning.'
                                    : 'No ministry records are available yet.'
                            }
                            globalFilterFn={(row, _columnId, filterValue) =>
                                [
                                    row.original.name,
                                    row.original.leaderName,
                                    row.original.contactEmail,
                                    row.original.statusLabel,
                                ]
                                    .filter(Boolean)
                                    .join(' ')
                                    .toLowerCase()
                                    .includes(String(filterValue).toLowerCase())
                            }
                        />
                    </CardContent>
                </Card>
            </div>
        </>
    );
}

MinistriesIndex.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: dashboard() },
        { title: 'Ministries', href: ministriesIndex() },
    ],
};
