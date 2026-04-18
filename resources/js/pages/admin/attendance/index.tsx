import { Head, Link } from '@inertiajs/react';
import type { ColumnDef } from '@tanstack/react-table';
import {
    ArrowRight,
    BarChart3,
    Plus,
    TrendingUp,
    Users,
    UserSquare2,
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
    create as attendanceCreate,
    index as attendanceIndex,
    show as attendanceShow,
} from '@/routes/attendance';
import type {
    AttendanceIndexPageProps,
    AttendanceSessionSummary,
} from '@/types';

export default function AttendanceIndex({
    sessions,
    counts,
    trend,
    typeBreakdown,
}: AttendanceIndexPageProps) {
    const can = useAdminCapabilities();
    const latestTrendPoint = trend.at(-1);
    const previousTrendPoint = trend.at(-2);
    const trendDelta =
        latestTrendPoint && previousTrendPoint
            ? latestTrendPoint.totalAttendance -
              previousTrendPoint.totalAttendance
            : null;
    const trendAverage =
        trend.length > 0
            ? Math.round(
                  trend.reduce(
                      (total, point) => total + point.totalAttendance,
                      0,
                  ) / trend.length,
              )
            : 0;
    const topType = [...typeBreakdown].sort(
        (first, second) => second.totalAttendance - first.totalAttendance,
    )[0];
    const totalTypeAttendance = typeBreakdown.reduce(
        (total, type) => total + type.totalAttendance,
        0,
    );
    const topTypeShare =
        topType && totalTypeAttendance > 0
            ? Math.round((topType.totalAttendance / totalTypeAttendance) * 100)
            : 0;
    const topTypeAverage = topType
        ? Math.round(topType.totalAttendance / topType.sessionCount)
        : 0;
    const trendStatus =
        trendDelta === null
            ? 'No comparison yet'
            : trendDelta > 0
              ? `Up ${trendDelta} from previous`
              : trendDelta < 0
                ? `Down ${Math.abs(trendDelta)} from previous`
                : 'Even with previous';
    const trendStatusClass =
        trendDelta === null || trendDelta === 0
            ? 'text-muted-foreground'
            : trendDelta > 0
              ? 'text-emerald-600 dark:text-emerald-400'
              : 'text-amber-600 dark:text-amber-400';
    const trendBarPercentage = Math.max(
        4,
        Math.min(
            100,
            counts.largestSession > 0 && latestTrendPoint
                ? Math.round(
                      (latestTrendPoint.totalAttendance /
                          counts.largestSession) *
                          100,
                  )
                : 4,
        ),
    );
    const columns = useMemo<ColumnDef<AttendanceSessionSummary>[]>(
        () => [
            {
                accessorKey: 'name',
                header: 'Session',
                cell: ({ row }) => (
                    <div className="min-w-56">
                        <Link
                            href={attendanceShow({
                                attendanceSession: row.original.id,
                            })}
                            prefetch
                            className="font-medium text-foreground underline-offset-4 hover:underline"
                        >
                            {row.original.name}
                        </Link>
                        <div className="text-sm text-muted-foreground">
                            {row.original.sessionDate ?? 'No date'}
                        </div>
                    </div>
                ),
            },
            {
                accessorKey: 'sessionTypeLabel',
                header: 'Type',
                cell: ({ row }) => (
                    <div className="text-muted-foreground">
                        {row.original.sessionTypeLabel}
                    </div>
                ),
            },
            {
                accessorKey: 'eventName',
                header: 'Event',
                cell: ({ row }) => (
                    <div className="text-muted-foreground">
                        {row.original.eventName ?? 'No linked event'}
                    </div>
                ),
            },
            {
                accessorKey: 'memberCount',
                header: 'Members',
                cell: ({ row }) => (
                    <div className="font-medium">
                        {row.original.memberCount}
                    </div>
                ),
            },
            {
                accessorKey: 'guestCount',
                header: 'Guests',
                cell: ({ row }) => (
                    <div className="font-medium">{row.original.guestCount}</div>
                ),
            },
            {
                accessorKey: 'totalAttendance',
                header: 'Total',
                cell: ({ row }) => (
                    <div className="font-semibold">
                        {row.original.totalAttendance}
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
                                href={attendanceShow({
                                    attendanceSession: row.original.id,
                                })}
                                prefetch
                            >
                                Open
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
            <Head title="Attendance" />

            <div className="flex flex-1 flex-col gap-6 overflow-x-auto p-4 md:p-6">
                <section className="overflow-hidden rounded-lg border bg-gradient-to-br from-cyan-50 via-background to-lime-50 shadow-sm dark:from-cyan-950/20 dark:via-background dark:to-lime-950/20">
                    <div className="grid gap-6 px-6 py-8 md:px-8">
                        <div className="space-y-4">
                            <div className="space-y-3">
                                <h1 className="text-3xl font-semibold tracking-tight">
                                    Attendance
                                </h1>
                                <p className="max-w-3xl text-sm leading-6 text-muted-foreground md:text-base">
                                    Define trackable services or ministry
                                    gatherings, record member and guest
                                    attendance, and review operational totals
                                    from one module.
                                </p>
                            </div>

                            <div className="flex flex-wrap gap-3">
                                {can.manageAttendance ? (
                                    <Button asChild>
                                        <Link
                                            href={attendanceCreate()}
                                            prefetch
                                        >
                                            <Plus />
                                            Add session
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

                <AdminStatsGrid>
                    <AdminStatsCard
                        title="Sessions"
                        value={counts.sessions}
                        status={counts.sessions > 0 ? 'within' : 'unknown'}
                        range={
                            counts.sessions > 0
                                ? 'Tracking active'
                                : 'Add sessions'
                        }
                        icon={UserSquare2}
                    />
                    <AdminStatsCard
                        title="Total attendance"
                        value={counts.totalAttendance}
                        status={
                            counts.totalAttendance > 0 ? 'within' : 'observe'
                        }
                        range={
                            counts.totalAttendance > 0
                                ? 'Entries recorded'
                                : 'Awaiting entries'
                        }
                        icon={Users}
                    />
                    <AdminStatsCard
                        title="Average session"
                        value={counts.averageAttendance}
                        status={
                            counts.averageAttendance > 0 ? 'within' : 'observe'
                        }
                        range={
                            counts.averageAttendance > 0
                                ? 'Average available'
                                : 'No average yet'
                        }
                        icon={TrendingUp}
                    />
                    <AdminStatsCard
                        title="Largest session"
                        value={counts.largestSession}
                        status={
                            counts.largestSession > 0 ? 'within' : 'observe'
                        }
                        range={
                            counts.largestSession > 0
                                ? 'Peak recorded'
                                : 'No peak yet'
                        }
                        icon={BarChart3}
                    />
                </AdminStatsGrid>

                <section className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
                    <Card>
                        <CardHeader>
                            <CardTitle>Recent sessions</CardTitle>
                            <CardDescription>
                                Review the latest attendance sessions and open a
                                detail page to record or inspect entries.
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <AdminRecordsDataTable
                                data={sessions}
                                columns={columns}
                                searchPlaceholder="Search sessions..."
                                emptyMessage={
                                    can.manageAttendance
                                        ? 'No sessions found. Add a session to start tracking attendance.'
                                        : 'No attendance sessions are available yet.'
                                }
                                globalFilterFn={(row, _columnId, filterValue) =>
                                    [
                                        row.original.name,
                                        row.original.sessionTypeLabel,
                                        row.original.sessionDate,
                                        row.original.eventName,
                                        String(row.original.memberCount),
                                        String(row.original.guestCount),
                                        String(row.original.totalAttendance),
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

                    <div className="grid content-start gap-5">
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <TrendingUp className="size-4 text-muted-foreground" />
                                    Recent trend
                                </CardTitle>
                                <CardDescription>
                                    Most recent session compared with the recent
                                    average.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                {latestTrendPoint ? (
                                    <div className="space-y-4 rounded-lg border bg-muted/20 p-4">
                                        <div className="flex items-start justify-between gap-4">
                                            <div>
                                                <div className="text-sm text-muted-foreground">
                                                    {latestTrendPoint.label}
                                                </div>
                                                <div className="mt-1 text-3xl font-semibold tabular-nums">
                                                    {
                                                        latestTrendPoint.totalAttendance
                                                    }
                                                </div>
                                            </div>
                                            <div
                                                className={`text-right text-sm font-medium ${trendStatusClass}`}
                                            >
                                                {trendStatus}
                                            </div>
                                        </div>

                                        <div className="h-2 overflow-hidden rounded-full bg-background">
                                            <div
                                                className="h-full rounded-full bg-primary/70"
                                                style={{
                                                    width: `${trendBarPercentage}%`,
                                                }}
                                            />
                                        </div>

                                        <div className="flex items-center justify-between gap-3 text-sm">
                                            <span className="text-muted-foreground">
                                                Recent average
                                            </span>
                                            <span className="font-semibold tabular-nums">
                                                {trendAverage}
                                            </span>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="rounded-lg border border-dashed bg-muted/20 p-4 text-sm text-muted-foreground">
                                        Trend data appears after sessions are
                                        created.
                                    </div>
                                )}
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <BarChart3 className="size-4 text-muted-foreground" />
                                    By type
                                </CardTitle>
                                <CardDescription>
                                    Highest-attendance session category.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                {topType ? (
                                    <div className="space-y-4 rounded-lg border bg-muted/20 p-4">
                                        <div className="flex items-start justify-between gap-4">
                                            <div className="min-w-0">
                                                <div className="truncate text-lg font-semibold">
                                                    {topType.sessionTypeLabel}
                                                </div>
                                                <div className="mt-1 text-sm text-muted-foreground">
                                                    {topType.sessionCount}{' '}
                                                    sessions
                                                </div>
                                            </div>
                                            <div className="text-right">
                                                <div className="text-2xl font-semibold tabular-nums">
                                                    {topType.totalAttendance}
                                                </div>
                                                <div className="text-sm text-muted-foreground">
                                                    total
                                                </div>
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-2 gap-3 text-sm">
                                            <div className="rounded-md bg-background p-3">
                                                <div className="text-muted-foreground">
                                                    Share
                                                </div>
                                                <div className="mt-1 font-semibold tabular-nums">
                                                    {topTypeShare}%
                                                </div>
                                            </div>
                                            <div className="rounded-md bg-background p-3">
                                                <div className="text-muted-foreground">
                                                    Average
                                                </div>
                                                <div className="mt-1 font-semibold tabular-nums">
                                                    {topTypeAverage}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="rounded-lg border border-dashed bg-muted/20 p-4 text-sm text-muted-foreground">
                                        Type summaries appear after sessions are
                                        created.
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </div>
                </section>
            </div>
        </>
    );
}

AttendanceIndex.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: dashboard() },
        { title: 'Attendance', href: attendanceIndex() },
    ],
};
