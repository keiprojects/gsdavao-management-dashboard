import { Head, Link } from '@inertiajs/react';
import {
    ArrowRight,
    BarChart3,
    Plus,
    TrendingUp,
    Users,
    UserSquare2,
} from 'lucide-react';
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
import { useAdminCapabilities } from '@/hooks/use-admin-capabilities';
import { dashboard } from '@/routes';
import {
    create as attendanceCreate,
    index as attendanceIndex,
    show as attendanceShow,
} from '@/routes/attendance';
import type { AttendanceIndexPageProps } from '@/types';

export default function AttendanceIndex({
    sessions,
    counts,
    trend,
    typeBreakdown,
}: AttendanceIndexPageProps) {
    const can = useAdminCapabilities();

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
                        range={counts.sessions > 0 ? 'Tracking active' : 'Add sessions'}
                        icon={UserSquare2}
                    />
                    <AdminStatsCard
                        title="Total attendance"
                        value={counts.totalAttendance}
                        status={counts.totalAttendance > 0 ? 'within' : 'observe'}
                        range={counts.totalAttendance > 0 ? 'Entries recorded' : 'Awaiting entries'}
                        icon={Users}
                    />
                    <AdminStatsCard
                        title="Average session"
                        value={counts.averageAttendance}
                        status={counts.averageAttendance > 0 ? 'within' : 'observe'}
                        range={counts.averageAttendance > 0 ? 'Average available' : 'No average yet'}
                        icon={TrendingUp}
                    />
                    <AdminStatsCard
                        title="Largest session"
                        value={counts.largestSession}
                        status={counts.largestSession > 0 ? 'within' : 'observe'}
                        range={counts.largestSession > 0 ? 'Peak recorded' : 'No peak yet'}
                        icon={BarChart3}
                    />
                </AdminStatsGrid>

                <section className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
                    <Card className="py-0">
                        <CardHeader>
                            <CardTitle>Recent sessions</CardTitle>
                            <CardDescription>
                                Review the latest attendance sessions and open a
                                detail page to record or inspect entries.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="grid gap-4">
                            {sessions.length > 0 ? (
                                sessions.map((session) => (
                                    <div
                                        key={session.id}
                                        className="rounded-lg border bg-muted/25 p-4"
                                    >
                                        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                                            <div className="space-y-3">
                                                <div className="flex items-center gap-3">
                                                    <div className="flex size-10 items-center justify-center rounded-lg bg-background shadow-sm">
                                                        <UserSquare2 className="size-5 text-muted-foreground" />
                                                    </div>
                                                    <div>
                                                        <h2 className="font-semibold">
                                                            {session.name}
                                                        </h2>
                                                        {session.sessionDate ? (
                                                            <p className="text-sm text-muted-foreground">
                                                                {
                                                                    session.sessionDate
                                                                }
                                                            </p>
                                                        ) : null}
                                                    </div>
                                                </div>

                                                <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm text-muted-foreground">
                                                    <span>
                                                        {
                                                            session.sessionTypeLabel
                                                        }
                                                    </span>
                                                    {session.eventName ? (
                                                        <span>
                                                            {session.eventName}
                                                        </span>
                                                    ) : null}
                                                    <span>
                                                        {
                                                            session.totalAttendance
                                                        }{' '}
                                                        total
                                                    </span>
                                                    <span>
                                                        {session.memberCount}{' '}
                                                        members
                                                    </span>
                                                    <span>
                                                        {session.guestCount}{' '}
                                                        guests
                                                    </span>
                                                </div>
                                            </div>

                                            <Button asChild variant="outline">
                                                <Link
                                                    href={attendanceShow({
                                                        attendanceSession:
                                                            session.id,
                                                    })}
                                                    prefetch
                                                >
                                                    Open session
                                                    <ArrowRight />
                                                </Link>
                                            </Button>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <AdminEmptyState
                                    icon={UserSquare2}
                                    title="No attendance sessions yet"
                                    description={
                                        can.manageAttendance
                                            ? 'Create the first session to start recording member and guest attendance for services or events.'
                                            : 'Attendance sessions will appear here once an authorized staff user starts tracking them.'
                                    }
                                    action={
                                        can.manageAttendance ? (
                                            <Button asChild>
                                                <Link
                                                    href={attendanceCreate()}
                                                    prefetch
                                                >
                                                    <Plus />
                                                    Add session
                                                </Link>
                                            </Button>
                                        ) : null
                                    }
                                />
                            )}
                        </CardContent>
                    </Card>

                    <div className="grid gap-5">
                        <Card className="py-0">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <TrendingUp className="size-5" />
                                    Recent trend
                                </CardTitle>
                                <CardDescription>
                                    Last six sessions by total attendance.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                {trend.length > 0 ? (
                                    trend.map((point) => (
                                        <div
                                            key={point.label}
                                            className="rounded-lg border bg-muted/40 p-3"
                                        >
                                            <div className="flex items-center justify-between gap-3 text-sm">
                                                <span className="text-muted-foreground">
                                                    {point.label}
                                                </span>
                                                <span className="font-semibold">
                                                    {point.totalAttendance}
                                                </span>
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <div className="rounded-lg border border-dashed bg-muted/20 p-4 text-sm text-muted-foreground">
                                        Trend data appears after sessions are
                                        created.
                                    </div>
                                )}
                            </CardContent>
                        </Card>

                        <Card className="py-0">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <BarChart3 className="size-5" />
                                    By type
                                </CardTitle>
                                <CardDescription>
                                    Attendance grouped by session type.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                {typeBreakdown.length > 0 ? (
                                    typeBreakdown.map((type) => (
                                        <div
                                            key={type.sessionType}
                                            className="rounded-lg border bg-muted/40 p-3"
                                        >
                                            <div className="flex items-start justify-between gap-3 text-sm">
                                                <div>
                                                    <div className="font-medium">
                                                        {type.sessionTypeLabel}
                                                    </div>
                                                    <div className="text-muted-foreground">
                                                        {type.sessionCount}{' '}
                                                        sessions
                                                    </div>
                                                </div>
                                                <div className="text-right font-semibold">
                                                    {type.totalAttendance}
                                                </div>
                                            </div>
                                        </div>
                                    ))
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
