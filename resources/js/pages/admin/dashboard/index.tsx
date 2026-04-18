import { Head, Link, router } from '@inertiajs/react';
import type { LucideIcon } from 'lucide-react';
import {
    CalendarClock,
    CheckCircle2,
    Filter,
    HeartHandshake,
    Home,
    Landmark,
    MapPin,
    RotateCcw,
    ShieldCheck,
    UserSquare2,
    Users,
} from 'lucide-react';
import type { FormEvent } from 'react';
import { useState } from 'react';
import { Area, AreaChart, CartesianGrid, XAxis } from 'recharts';
import { AdminStatsCard, AdminStatsGrid } from '@/components/admin/stats-card';
import type { AdminStatsStatus } from '@/components/admin/stats-card';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import {
    ChartContainer,
    ChartLegend,
    ChartLegendContent,
    ChartTooltip,
    ChartTooltipContent,
} from '@/components/ui/chart';
import type { ChartConfig } from '@/components/ui/chart';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAdminCapabilities } from '@/hooks/use-admin-capabilities';
import { dashboard } from '@/routes';
import { index as attendanceIndex } from '@/routes/attendance';
import { index as donationsIndex } from '@/routes/donations';
import { index as eventsIndex, show as eventsShow } from '@/routes/events';
import { index as financeIndex } from '@/routes/finance';
import { index as householdsIndex } from '@/routes/households';
import { index as membersIndex } from '@/routes/members';
import { index as staffUsersIndex } from '@/routes/staff-users';
import type {
    AdminCapabilities,
    DashboardMetric,
    DashboardMetricKey,
    DashboardPageProps,
    DashboardReminder,
} from '@/types';

const metricIcons: Record<DashboardMetricKey, LucideIcon> = {
    members: Users,
    households: Home,
    attendance: UserSquare2,
    donations: HeartHandshake,
    finance: Landmark,
};

const attendanceChartConfig = {
    members: {
        label: 'Members',
        color: 'var(--chart-2)',
    },
    guests: {
        label: 'Guests',
        color: 'var(--chart-4)',
    },
} satisfies ChartConfig;

const moduleLinks: Array<{
    key: keyof Pick<
        AdminCapabilities,
        | 'members'
        | 'households'
        | 'attendance'
        | 'events'
        | 'donations'
        | 'finance'
        | 'access'
    >;
    title: string;
    description: string;
    href: string;
    icon: LucideIcon;
}> = [
    {
        key: 'members',
        title: 'Members',
        description: 'People records, lists, and member profile workflows.',
        href: membersIndex().url,
        icon: Users,
    },
    {
        key: 'households',
        title: 'Households',
        description: 'Family grouping and shared household views.',
        href: householdsIndex().url,
        icon: Home,
    },
    {
        key: 'attendance',
        title: 'Attendance',
        description: 'Sessions, entries, and operational summaries.',
        href: attendanceIndex().url,
        icon: UserSquare2,
    },
    {
        key: 'events',
        title: 'Events',
        description: 'Calendar records and event detail flows.',
        href: eventsIndex().url,
        icon: CalendarClock,
    },
    {
        key: 'donations',
        title: 'Donations',
        description: 'Giving records, funds, and finance summaries.',
        href: donationsIndex().url,
        icon: HeartHandshake,
    },
    {
        key: 'finance',
        title: 'Finance',
        description:
            'Ledger income, offering batches, expenses, and net movement.',
        href: financeIndex().url,
        icon: Landmark,
    },
    {
        key: 'access',
        title: 'Access',
        description: 'Staff accounts, roles, and permission boundaries.',
        href: staffUsersIndex().url,
        icon: ShieldCheck,
    },
];

export default function Dashboard({
    filters,
    metrics,
    attendanceTrend,
    upcomingEvents,
    reminders,
}: DashboardPageProps) {
    const can = useAdminCapabilities();
    const enabledModules = moduleLinks.filter((module) => can[module.key]);
    const [dateFilters, setDateFilters] = useState({
        startDate: filters.startDate ?? '',
        endDate: filters.endDate ?? '',
    });

    function submitFilters(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        router.get(
            dashboard().url,
            {
                start_date: dateFilters.startDate || undefined,
                end_date: dateFilters.endDate || undefined,
            },
            {
                preserveScroll: true,
            },
        );
    }

    return (
        <>
            <Head title="Dashboard" />

            <div className="flex flex-1 flex-col gap-5 overflow-x-auto p-4 md:p-6">
                <section className="overflow-hidden rounded-lg border bg-linear-to-br from-cyan-100 via-background to-amber-100 shadow-sm dark:from-cyan-950/40 dark:via-background dark:to-amber-950/40">
                    <div className="grid gap-6 px-5 py-6 md:px-6 xl:grid-cols-[minmax(0,1fr)_380px]">
                        <div className="flex flex-col justify-center gap-3">
                            <h1 className="text-3xl font-semibold tracking-tight">
                                Church operations at a glance
                            </h1>
                            <p className="max-w-3xl text-sm leading-6 text-muted-foreground md:text-base">
                                Review people, attendance, events, giving, and
                                access activity from one shared date window.
                            </p>
                        </div>

                        <form
                            onSubmit={submitFilters}
                            className="rounded-lg border border-white/70 bg-white/75 p-4 shadow-sm dark:border-white/10 dark:bg-black/15"
                        >
                            <div className="mb-4 flex flex-col gap-1">
                                <h2 className="text-sm font-semibold">
                                    Date window
                                </h2>
                                <p className="text-sm text-muted-foreground">
                                    {filters.rangeLabel}
                                </p>
                            </div>

                            <div className="grid gap-3 sm:grid-cols-2">
                                <div className="grid gap-2">
                                    <Label htmlFor="dashboard-start-date">
                                        From
                                    </Label>
                                    <Input
                                        id="dashboard-start-date"
                                        type="date"
                                        value={dateFilters.startDate}
                                        onChange={(event) =>
                                            setDateFilters((current) => ({
                                                ...current,
                                                startDate: event.target.value,
                                            }))
                                        }
                                    />
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="dashboard-end-date">
                                        To
                                    </Label>
                                    <Input
                                        id="dashboard-end-date"
                                        type="date"
                                        value={dateFilters.endDate}
                                        onChange={(event) =>
                                            setDateFilters((current) => ({
                                                ...current,
                                                endDate: event.target.value,
                                            }))
                                        }
                                    />
                                </div>
                            </div>

                            <div className="mt-4 flex flex-wrap gap-3">
                                <Button type="submit">
                                    <Filter />
                                    Apply
                                </Button>
                                <Button asChild variant="outline">
                                    <Link href={dashboard()} prefetch>
                                        <RotateCcw />
                                        Reset
                                    </Link>
                                </Button>
                            </div>
                        </form>
                    </div>
                </section>

                <AdminStatsGrid>
                    {metrics.map((metric) => (
                        <MetricCard
                            key={metric.key}
                            metric={metric}
                            canOpen={can[metric.key]}
                        />
                    ))}
                </AdminStatsGrid>

                <section className="grid gap-5">
                    <AttendanceTrendChart
                        attendanceTrend={attendanceTrend}
                        rangeLabel={filters.rangeLabel}
                    />

                    <div className="grid gap-5 lg:grid-cols-2">
                        <Card>
                            <CardHeader>
                                <CardTitle>Upcoming events</CardTitle>
                                <CardDescription>
                                    Calendar records from today forward.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                {upcomingEvents.length > 0 ? (
                                    upcomingEvents.map((event) => {
                                        const eventContent = (
                                            <EventRow
                                                name={event.name}
                                                ministry={event.ministry}
                                                startsAtDisplay={
                                                    event.startsAtDisplay
                                                }
                                                location={event.location}
                                                attendanceSessionCount={
                                                    event.attendanceSessionCount
                                                }
                                            />
                                        );

                                        return can.events ? (
                                            <Link
                                                key={event.id}
                                                href={eventsShow({
                                                    event: event.id,
                                                })}
                                                prefetch
                                            >
                                                {eventContent}
                                            </Link>
                                        ) : (
                                            <div key={event.id}>
                                                {eventContent}
                                            </div>
                                        );
                                    })
                                ) : (
                                    <EmptyPanel>
                                        No upcoming events match this dashboard
                                        window.
                                    </EmptyPanel>
                                )}
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>Operational reminders</CardTitle>
                                <CardDescription>
                                    Gaps and follow-ups from the current data.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                {reminders.length > 0 ? (
                                    reminders.map((reminder) => (
                                        <ReminderRow
                                            key={reminder.key}
                                            reminder={reminder}
                                            canOpen={canOpenReminder(
                                                can,
                                                reminder,
                                            )}
                                        />
                                    ))
                                ) : (
                                    <div className="rounded-lg border bg-emerald-50/70 p-4 text-sm text-emerald-950 dark:bg-emerald-950/20 dark:text-emerald-100">
                                        <div className="flex items-center gap-2 font-medium">
                                            <CheckCircle2 className="size-4" />
                                            No immediate follow-ups
                                        </div>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </div>
                </section>

                <Card>
                    <CardHeader>
                        <CardTitle>Module lanes</CardTitle>
                        <CardDescription>
                            Role-aware shortcuts for the modules this account
                            can open.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                        {enabledModules.length > 0 ? (
                            enabledModules.map((module) => {
                                const ModuleIcon = module.icon;

                                return (
                                    <Link
                                        key={module.title}
                                        href={module.href}
                                        prefetch
                                        className="rounded-lg border bg-muted/25 p-4 transition hover:border-primary/40 hover:bg-muted/50"
                                    >
                                        <div className="mb-3 flex items-center gap-3">
                                            <div className="flex size-10 items-center justify-center rounded-lg bg-background shadow-sm">
                                                <ModuleIcon className="size-5 text-muted-foreground" />
                                            </div>
                                            <h2 className="font-semibold">
                                                {module.title}
                                            </h2>
                                        </div>
                                        <p className="text-sm leading-6 text-muted-foreground">
                                            {module.description}
                                        </p>
                                    </Link>
                                );
                            })
                        ) : (
                            <div className="rounded-lg border border-dashed bg-muted/20 p-4 text-sm leading-6 text-muted-foreground md:col-span-2 xl:col-span-3">
                                No protected admin modules are currently
                                assigned to this account.
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </>
    );
}

function MetricCard({
    metric,
    canOpen,
}: {
    metric: DashboardMetric;
    canOpen: boolean;
}) {
    const Icon = metricIcons[metric.key];
    const status = resolveMetricStatus(metric);
    const content = (
        <AdminStatsCard
            title={metric.label}
            value={metric.value}
            status={status.status}
            range={status.range}
            icon={Icon}
        />
    );

    if (canOpen) {
        return (
            <Link
                href={metric.href}
                prefetch
                className="block rounded-lg transition outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
            >
                {content}
            </Link>
        );
    }

    return <div className="opacity-90">{content}</div>;
}

function resolveMetricStatus(metric: DashboardMetric): {
    status: AdminStatsStatus;
    range: string;
} {
    if (metric.isRestricted) {
        return {
            status: 'unknown',
            range: 'Access required',
        };
    }

    const numericValue = Number(metric.value.replace(/[^\d.-]/g, ''));

    if (metric.key === 'members') {
        return {
            status: numericValue > 0 ? 'within' : 'unknown',
            range: numericValue > 0 ? 'Directory active' : 'Add records',
        };
    }

    if (metric.key === 'households') {
        return {
            status: numericValue > 0 ? 'within' : 'unknown',
            range: numericValue > 0 ? 'Grouping active' : 'Add households',
        };
    }

    if (metric.key === 'attendance') {
        return {
            status: numericValue > 0 ? 'within' : 'observe',
            range:
                numericValue > 0
                    ? 'Attendance recorded'
                    : attendanceSessionRange(metric.context),
        };
    }

    if (metric.key === 'donations') {
        return {
            status: numericValue > 0 ? 'within' : 'observe',
            range: numericValue > 0 ? 'Giving recorded' : 'No giving yet',
        };
    }

    if (metric.key === 'finance') {
        return {
            status: numericValue >= 0 ? 'within' : 'observe',
            range: metric.isRestricted ? 'Access required' : 'Net movement',
        };
    }

    return {
        status: 'unknown',
        range: 'Review needed',
    };
}

function attendanceSessionRange(context: string): string {
    const sessionCount = context.match(/^(\d+) attendance sessions?/);

    if (!sessionCount) {
        return 'Awaiting entries';
    }

    return `${sessionCount[1]} sessions tracked`;
}

function AttendanceTrendChart({
    attendanceTrend,
    rangeLabel,
}: {
    attendanceTrend: DashboardPageProps['attendanceTrend'];
    rangeLabel: string;
}) {
    const chartData = attendanceTrend.map((point) => ({
        date: point.label,
        members: point.memberCount,
        guests: point.guestCount,
    }));

    return (
        <Card className="overflow-hidden pt-0">
            <CardHeader className="flex items-start justify-between gap-4 border-b py-5 sm:flex-row sm:items-center">
                <div className="grid gap-1">
                    <CardTitle>Attendance trend</CardTitle>
                    <CardDescription>
                        Members and guests across {rangeLabel}.
                    </CardDescription>
                </div>
            </CardHeader>
            <CardContent className="px-3 pt-5 pb-4 sm:px-6 sm:pt-6">
                {attendanceTrend.length > 0 ? (
                    <ChartContainer
                        config={attendanceChartConfig}
                        className="aspect-auto h-[280px] w-full"
                    >
                        <AreaChart
                            accessibilityLayer
                            data={chartData}
                            margin={{
                                left: 12,
                                right: 12,
                                top: 8,
                            }}
                        >
                            <defs>
                                <linearGradient
                                    id="fillMembersAttendance"
                                    x1="0"
                                    y1="0"
                                    x2="0"
                                    y2="1"
                                >
                                    <stop
                                        offset="5%"
                                        stopColor="var(--color-members)"
                                        stopOpacity={0.7}
                                    />
                                    <stop
                                        offset="95%"
                                        stopColor="var(--color-members)"
                                        stopOpacity={0.08}
                                    />
                                </linearGradient>
                                <linearGradient
                                    id="fillGuestsAttendance"
                                    x1="0"
                                    y1="0"
                                    x2="0"
                                    y2="1"
                                >
                                    <stop
                                        offset="5%"
                                        stopColor="var(--color-guests)"
                                        stopOpacity={0.65}
                                    />
                                    <stop
                                        offset="95%"
                                        stopColor="var(--color-guests)"
                                        stopOpacity={0.08}
                                    />
                                </linearGradient>
                            </defs>
                            <CartesianGrid vertical={false} />
                            <XAxis
                                dataKey="date"
                                tickLine={false}
                                axisLine={false}
                                tickMargin={8}
                                minTickGap={32}
                                tickFormatter={formatChartLabel}
                            />
                            <ChartTooltip
                                cursor={false}
                                content={
                                    <ChartTooltipContent
                                        indicator="dot"
                                        labelFormatter={formatChartLabel}
                                    />
                                }
                            />
                            <Area
                                dataKey="guests"
                                type="natural"
                                fill="url(#fillGuestsAttendance)"
                                stroke="var(--color-guests)"
                                stackId="a"
                            />
                            <Area
                                dataKey="members"
                                type="natural"
                                fill="url(#fillMembersAttendance)"
                                stroke="var(--color-members)"
                                stackId="a"
                            />
                            <ChartLegend content={<ChartLegendContent />} />
                        </AreaChart>
                    </ChartContainer>
                ) : (
                    <div className="flex min-h-[280px] items-center">
                        <EmptyPanel>
                            Attendance chart data appears after sessions exist
                            in this date window.
                        </EmptyPanel>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}

function formatChartLabel(label: string): string {
    const date = new Date(label);

    if (Number.isNaN(date.getTime())) {
        return label;
    }

    return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
    });
}

function EventRow({
    name,
    ministry,
    startsAtDisplay,
    location,
    attendanceSessionCount,
}: {
    name: string;
    ministry: string;
    startsAtDisplay: string | null;
    location: string | null;
    attendanceSessionCount: number;
}) {
    return (
        <div className="rounded-lg border bg-muted/25 p-4 transition hover:border-primary/40 hover:bg-muted/50">
            <div className="flex items-start gap-3">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-background shadow-sm">
                    <CalendarClock className="size-5 text-muted-foreground" />
                </div>
                <div className="min-w-0 flex-1 space-y-3">
                    <div className="space-y-1">
                        <div className="font-medium break-words">{name}</div>
                        {startsAtDisplay ? (
                            <div className="text-sm text-muted-foreground">
                                {startsAtDisplay}
                            </div>
                        ) : null}
                    </div>

                    <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs text-muted-foreground">
                        <span>{ministry}</span>
                        {location ? (
                            <span className="inline-flex items-center gap-1">
                                <MapPin className="size-3" />
                                {location}
                            </span>
                        ) : null}
                        {attendanceSessionCount > 0 ? (
                            <span>
                                {attendanceSessionCount} attendance{' '}
                                {attendanceSessionCount === 1
                                    ? 'session'
                                    : 'sessions'}
                            </span>
                        ) : null}
                    </div>
                </div>
            </div>
        </div>
    );
}

function ReminderRow({
    reminder,
    canOpen,
}: {
    reminder: DashboardReminder;
    canOpen: boolean;
}) {
    const panelClass =
        reminder.tone === 'attention'
            ? 'border-amber-200 bg-amber-50/70 text-amber-950 dark:border-amber-900/60 dark:bg-amber-950/20 dark:text-amber-100'
            : 'border-border bg-muted/25 text-foreground';
    const content = (
        <div className={`rounded-lg border p-4 text-sm ${panelClass}`}>
            <div className="font-medium">{reminder.title}</div>
            <p className="mt-1 leading-6 opacity-80">{reminder.description}</p>
        </div>
    );

    if (reminder.href !== null && canOpen) {
        return (
            <Link href={reminder.href} prefetch>
                {content}
            </Link>
        );
    }

    return content;
}

function EmptyPanel({ children }: { children: string }) {
    return (
        <div className="rounded-lg border border-dashed bg-muted/20 p-4 text-sm leading-6 text-muted-foreground">
            {children}
        </div>
    );
}

function canOpenReminder(
    can: AdminCapabilities,
    reminder: DashboardReminder,
): boolean {
    if (reminder.key === 'attendance') {
        return can.attendance;
    }

    if (reminder.key === 'events') {
        return can.events;
    }

    if (reminder.key === 'donations') {
        return can.donations;
    }

    if (reminder.key === 'finance') {
        return can.finance;
    }

    if (reminder.key === 'households') {
        return can.members;
    }

    return false;
}

Dashboard.layout = {
    breadcrumbs: [
        {
            title: 'Dashboard',
            href: dashboard(),
        },
    ],
};
