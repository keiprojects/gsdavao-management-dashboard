import { Head, Link } from '@inertiajs/react';
import type { ColumnDef } from '@tanstack/react-table';
import {
    ArrowRight,
    CalendarCheck,
    CalendarClock,
    Link2,
    MapPin,
    Plus,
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
    create as eventsCreate,
    index as eventsIndex,
    show as eventsShow,
} from '@/routes/events';
import type { EventListItem, EventsIndexPageProps } from '@/types';

export default function EventsIndex({ events, counts }: EventsIndexPageProps) {
    const can = useAdminCapabilities();
    const columns = useMemo<ColumnDef<EventListItem>[]>(
        () => [
            {
                accessorKey: 'name',
                header: 'Event',
                cell: ({ row }) => (
                    <div className="min-w-56">
                        <Link
                            href={eventsShow({ event: row.original.id })}
                            prefetch
                            className="font-medium text-foreground underline-offset-4 hover:underline"
                        >
                            {row.original.name}
                        </Link>
                        <div className="text-sm text-muted-foreground">
                            {row.original.eventTypeLabel}
                            {row.original.ministryId ? (
                                <> - {row.original.ministry}</>
                            ) : null}
                        </div>
                    </div>
                ),
            },
            {
                accessorKey: 'startsAtDisplay',
                header: 'Starts',
                cell: ({ row }) => (
                    <div className="text-muted-foreground">
                        {row.original.startsAtDisplay ?? 'Unscheduled'}
                    </div>
                ),
            },
            {
                accessorKey: 'endsAtDisplay',
                header: 'Ends',
                cell: ({ row }) => (
                    <div className="text-muted-foreground">
                        {row.original.endsAtDisplay ?? 'No end time'}
                    </div>
                ),
            },
            {
                accessorKey: 'location',
                header: 'Location',
                cell: ({ row }) => (
                    <div className="flex items-center gap-2 text-muted-foreground">
                        {row.original.location ? (
                            <MapPin className="size-4" />
                        ) : null}
                        {row.original.location ?? 'No location'}
                    </div>
                ),
            },
            {
                accessorKey: 'attendanceSessionCount',
                header: 'Attendance',
                cell: ({ row }) => (
                    <div className="font-medium">
                        {row.original.attendanceSessionCount} sessions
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
                                href={eventsShow({ event: row.original.id })}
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
            <Head title="Events" />

            <div className="flex flex-1 flex-col gap-6 overflow-x-auto p-4 md:p-6">
                <section className="overflow-hidden rounded-lg border bg-gradient-to-br from-rose-50 via-background to-sky-50 shadow-sm dark:from-rose-950/20 dark:via-background dark:to-sky-950/20">
                    <div className="grid gap-6 px-6 py-8 md:px-8">
                        <div className="space-y-4">
                            <div className="space-y-3">
                                <h1 className="text-3xl font-semibold tracking-tight">
                                    Events
                                </h1>
                                <p className="max-w-3xl text-sm leading-6 text-muted-foreground md:text-base">
                                    Manage scheduled church activities by type,
                                    time, and location, then connect
                                    attendance sessions when an event needs
                                    attendance context.
                                </p>
                            </div>

                            <div className="flex flex-wrap gap-3">
                                {can.manageEvents ? (
                                    <Button asChild>
                                        <Link href={eventsCreate()} prefetch>
                                            <Plus />
                                            Add event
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

                <AdminStatsGrid className="md:grid-cols-3 xl:grid-cols-3">
                    <AdminStatsCard
                        title="Events"
                        value={counts.events}
                        status={counts.events > 0 ? 'within' : 'unknown'}
                        range={
                            counts.events > 0 ? 'Calendar active' : 'Add events'
                        }
                        icon={CalendarClock}
                    />
                    <AdminStatsCard
                        title="Upcoming"
                        value={counts.upcomingEvents}
                        status={
                            counts.upcomingEvents > 0 ? 'within' : 'observe'
                        }
                        range={
                            counts.upcomingEvents > 0
                                ? 'On calendar'
                                : 'No upcoming'
                        }
                        icon={CalendarCheck}
                    />
                    <AdminStatsCard
                        title="Attendance links"
                        value={counts.linkedAttendanceSessions}
                        status={
                            counts.linkedAttendanceSessions > 0
                                ? 'within'
                                : 'observe'
                        }
                        range={`${counts.linkedAttendanceSessions} linked sessions`}
                        icon={Link2}
                    />
                </AdminStatsGrid>

                <Card>
                    <CardHeader>
                        <CardTitle>Scheduled events</CardTitle>
                        <CardDescription>
                            Upcoming and past events sorted by their start time.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <AdminRecordsDataTable
                            data={events}
                            columns={columns}
                            searchPlaceholder="Search events..."
                            emptyMessage={
                                can.manageEvents
                                    ? 'No events found. Add an event to start the calendar.'
                                    : 'No event records are available yet.'
                            }
                            globalFilterFn={(row, _columnId, filterValue) =>
                                [
                                    row.original.name,
                                    row.original.eventTypeLabel,
                                    row.original.ministry,
                                    row.original.location,
                                    row.original.startsAtDisplay,
                                    row.original.endsAtDisplay,
                                    String(row.original.attendanceSessionCount),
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

EventsIndex.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: dashboard() },
        { title: 'Events', href: eventsIndex() },
    ],
};
