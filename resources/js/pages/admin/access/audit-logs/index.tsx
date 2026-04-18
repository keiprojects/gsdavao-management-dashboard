import { Head, Link } from '@inertiajs/react';
import type { ColumnDef } from '@tanstack/react-table';
import { ArrowRight, FileClock, ShieldCheck } from 'lucide-react';
import { useMemo } from 'react';
import { AdminStatsCard, AdminStatsGrid } from '@/components/admin/stats-card';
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
import { index as auditLogsIndex } from '@/routes/audit-logs';
import { index as rolesIndex } from '@/routes/roles';
import { index as staffUsersIndex } from '@/routes/staff-users';
import type { AuditLogIndexPageProps, AuditLogSummary } from '@/types';

export default function AuditLogsIndex({
    auditLogs,
    counts,
}: AuditLogIndexPageProps) {
    const columns = useMemo<ColumnDef<AuditLogSummary>[]>(
        () => [
            {
                accessorKey: 'summary',
                header: 'Activity',
                cell: ({ row }) => (
                    <div className="min-w-72">
                        <div className="font-medium">
                            {row.original.summary}
                        </div>
                        <div className="text-sm text-muted-foreground">
                            {row.original.action}
                        </div>
                    </div>
                ),
            },
            {
                accessorKey: 'actorName',
                header: 'Actor',
                cell: ({ row }) => (
                    <div className="min-w-48">
                        <div className="font-medium">
                            {row.original.actorName}
                        </div>
                        <div className="text-sm text-muted-foreground">
                            {row.original.actorEmail ?? 'No email'}
                        </div>
                    </div>
                ),
            },
            {
                accessorKey: 'subjectType',
                header: 'Subject',
                cell: ({ row }) => (
                    <div className="text-muted-foreground">
                        {row.original.subjectType
                            ? `${row.original.subjectType} #${row.original.subjectId}`
                            : 'No subject'}
                    </div>
                ),
            },
            {
                accessorKey: 'occurredAtDisplay',
                header: 'Occurred',
                cell: ({ row }) => (
                    <div className="text-muted-foreground">
                        {row.original.occurredAtDisplay ?? 'Unknown'}
                    </div>
                ),
            },
            {
                accessorKey: 'changes',
                header: 'Changes',
                cell: ({ row }) => (
                    <div className="flex flex-wrap gap-2">
                        {row.original.changes.length > 0 ? (
                            row.original.changes.slice(0, 3).map((change) => (
                                <Badge
                                    key={`${row.original.id}-${change.field}`}
                                    variant="secondary"
                                >
                                    {change.field}
                                </Badge>
                            ))
                        ) : (
                            <span className="text-muted-foreground">
                                No field changes
                            </span>
                        )}
                    </div>
                ),
            },
            {
                accessorKey: 'ipAddress',
                header: 'IP address',
                cell: ({ row }) => (
                    <div className="text-muted-foreground">
                        {row.original.ipAddress ?? 'Unavailable'}
                    </div>
                ),
            },
        ],
        [],
    );

    return (
        <>
            <Head title="Audit Logs" />

            <div className="flex flex-1 flex-col gap-6 overflow-x-auto p-4 md:p-6">
                <section className="overflow-hidden rounded-lg border bg-gradient-to-br from-slate-50 via-background to-amber-50 shadow-sm dark:from-slate-950/30 dark:via-background dark:to-amber-950/20">
                    <div className="grid gap-6 px-6 py-8 md:px-8">
                        <div className="space-y-4">
                            <div className="space-y-3">
                                <h1 className="text-3xl font-semibold tracking-tight">
                                    Audit logs
                                </h1>
                                <p className="max-w-3xl text-sm leading-6 text-muted-foreground md:text-base">
                                    Review recent role, people, attendance,
                                    event, household, and donation activity
                                    captured from sensitive admin workflows.
                                </p>
                            </div>

                            <div className="flex flex-wrap gap-3">
                                <Button asChild>
                                    <Link href={staffUsersIndex()} prefetch>
                                        Staff access
                                        <ArrowRight />
                                    </Link>
                                </Button>
                                <Button asChild variant="outline">
                                    <Link href={rolesIndex()} prefetch>
                                        Role blueprint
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

                <AdminStatsGrid>
                    <AdminStatsCard
                        title="Total records"
                        value={counts.total}
                        status={counts.total > 0 ? 'within' : 'unknown'}
                        range={
                            counts.total > 0
                                ? 'Audit active'
                                : 'No activity yet'
                        }
                        icon={FileClock}
                    />
                    <AdminStatsCard
                        title="Today"
                        value={counts.today}
                        status={counts.today > 0 ? 'within' : 'observe'}
                        range={
                            counts.today > 0 ? 'Activity today' : 'Quiet today'
                        }
                        icon={FileClock}
                    />
                    <AdminStatsCard
                        title="Role changes"
                        value={counts.roleChanges}
                        status={counts.roleChanges > 0 ? 'within' : 'observe'}
                        range={`${counts.roleChanges} access changes`}
                        icon={ShieldCheck}
                    />
                    <AdminStatsCard
                        title="Donation records"
                        value={counts.donationChanges}
                        status={
                            counts.donationChanges > 0 ? 'within' : 'observe'
                        }
                        range={`${counts.donationChanges} finance changes`}
                        icon={FileClock}
                    />
                </AdminStatsGrid>

                <Card>
                    <CardHeader>
                        <CardTitle>Recent activity</CardTitle>
                        <CardDescription>
                            Newest audited actions appear first.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <AdminRecordsDataTable
                            data={auditLogs}
                            columns={columns}
                            searchPlaceholder="Search audit logs..."
                            emptyMessage="No audit records found."
                            globalFilterFn={(row, _columnId, filterValue) =>
                                [
                                    row.original.summary,
                                    row.original.action,
                                    row.original.actorName,
                                    row.original.actorEmail,
                                    row.original.subjectType,
                                    row.original.subjectId
                                        ? String(row.original.subjectId)
                                        : null,
                                    row.original.occurredAtDisplay,
                                    row.original.ipAddress,
                                    ...row.original.changes.map(
                                        (change) => change.field,
                                    ),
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

AuditLogsIndex.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: dashboard() },
        { title: 'Access', href: staffUsersIndex() },
        { title: 'Audit logs', href: auditLogsIndex() },
    ],
};
