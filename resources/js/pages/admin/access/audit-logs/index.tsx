import { Head, Link } from '@inertiajs/react';
import { ArrowRight, FileClock, ShieldCheck } from 'lucide-react';
import { AdminEmptyState } from '@/components/admin/empty-state';
import { AdminStatsCard, AdminStatsGrid } from '@/components/admin/stats-card';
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
import type { AuditLogIndexPageProps } from '@/types';

export default function AuditLogsIndex({
    auditLogs,
    counts,
}: AuditLogIndexPageProps) {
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
                        range={counts.total > 0 ? 'Audit active' : 'No activity yet'}
                        icon={FileClock}
                    />
                    <AdminStatsCard
                        title="Today"
                        value={counts.today}
                        status={counts.today > 0 ? 'within' : 'observe'}
                        range={counts.today > 0 ? 'Activity today' : 'Quiet today'}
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
                        status={counts.donationChanges > 0 ? 'within' : 'observe'}
                        range={`${counts.donationChanges} finance changes`}
                        icon={FileClock}
                    />
                </AdminStatsGrid>

                <Card className="py-0">
                    <CardHeader>
                        <CardTitle>Recent activity</CardTitle>
                        <CardDescription>
                            Newest audited actions appear first.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="grid gap-4">
                        {auditLogs.length > 0 ? (
                            auditLogs.map((auditLog) => (
                                <div
                                    key={auditLog.id}
                                    className="rounded-lg border bg-muted/25 p-4"
                                >
                                    <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
                                        <div className="space-y-4">
                                            <div className="flex items-start gap-3">
                                                <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-background shadow-sm">
                                                    <FileClock className="size-5 text-muted-foreground" />
                                                </div>
                                                <div className="space-y-1">
                                                    <h2 className="font-semibold">
                                                        {auditLog.summary}
                                                    </h2>
                                                    <p className="text-sm text-muted-foreground">
                                                        {auditLog.actorName}
                                                        {auditLog.actorEmail
                                                            ? ` | ${auditLog.actorEmail}`
                                                            : ''}
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm text-muted-foreground">
                                                <span>{auditLog.action}</span>
                                                {auditLog.subjectType ? (
                                                    <span>
                                                        {auditLog.subjectType} #
                                                        {auditLog.subjectId}
                                                    </span>
                                                ) : null}
                                                {auditLog.occurredAtDisplay ? (
                                                    <span>
                                                        {
                                                            auditLog.occurredAtDisplay
                                                        }
                                                    </span>
                                                ) : null}
                                                {auditLog.ipAddress ? (
                                                    <span>
                                                        {auditLog.ipAddress}
                                                    </span>
                                                ) : null}
                                            </div>

                                            {auditLog.changes.length > 0 ? (
                                                <div className="grid gap-2 md:grid-cols-2">
                                                    {auditLog.changes
                                                        .slice(0, 6)
                                                        .map((change) => (
                                                            <div
                                                                key={`${auditLog.id}-${change.field}`}
                                                                className="rounded-lg border bg-background p-3 text-sm"
                                                            >
                                                                <div className="font-medium">
                                                                    {
                                                                        change.field
                                                                    }
                                                                </div>
                                                                <div className="mt-1 grid gap-1 text-muted-foreground">
                                                                    <span>
                                                                        Before:{' '}
                                                                        {
                                                                            change.oldValue
                                                                        }
                                                                    </span>
                                                                    <span>
                                                                        After:{' '}
                                                                        {
                                                                            change.newValue
                                                                        }
                                                                    </span>
                                                                </div>
                                                            </div>
                                                        ))}
                                                </div>
                                            ) : null}
                                        </div>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <AdminEmptyState
                                icon={ShieldCheck}
                                title="No audit records yet"
                                description="Sensitive activity will appear here after staff roles, member records, household records, attendance entries, events, or donations are changed."
                            />
                        )}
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
