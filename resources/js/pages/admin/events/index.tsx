import { Head, Link } from '@inertiajs/react';
import { ArrowRight, CalendarCheck, CalendarClock, Link2, MapPin, Plus } from 'lucide-react';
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
    create as eventsCreate,
    index as eventsIndex,
    show as eventsShow,
} from '@/routes/events';
import type { EventsIndexPageProps } from '@/types';

export default function EventsIndex({ events, counts }: EventsIndexPageProps) {
    const can = useAdminCapabilities();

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
                                    Manage scheduled church activities by
                                    ministry, time, and location, then connect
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
                        range={counts.events > 0 ? 'Calendar active' : 'Add events'}
                        icon={CalendarClock}
                    />
                    <AdminStatsCard
                        title="Upcoming"
                        value={counts.upcomingEvents}
                        status={counts.upcomingEvents > 0 ? 'within' : 'observe'}
                        range={counts.upcomingEvents > 0 ? 'On calendar' : 'No upcoming'}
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

                <Card className="py-0">
                    <CardHeader>
                        <CardTitle>Scheduled events</CardTitle>
                        <CardDescription>
                            Upcoming and past events sorted by their start time.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="grid gap-4">
                        {events.length > 0 ? (
                            events.map((event) => (
                                <div
                                    key={event.id}
                                    className="rounded-lg border bg-muted/25 p-4"
                                >
                                    <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                                        <div className="space-y-3">
                                            <div className="flex items-center gap-3">
                                                <div className="flex size-10 items-center justify-center rounded-lg bg-background shadow-sm">
                                                    <CalendarClock className="size-5 text-muted-foreground" />
                                                </div>
                                                <div>
                                                    <h2 className="font-semibold">
                                                        {event.name}
                                                    </h2>
                                                    {event.startsAtDisplay ? (
                                                        <p className="text-sm text-muted-foreground">
                                                            {
                                                                event.startsAtDisplay
                                                            }
                                                        </p>
                                                    ) : null}
                                                </div>
                                            </div>

                                            <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm text-muted-foreground">
                                                <span>{event.ministry}</span>
                                                {event.location ? (
                                                    <span className="inline-flex items-center gap-1">
                                                        <MapPin className="size-3" />
                                                        {event.location}
                                                    </span>
                                                ) : null}
                                                {event.attendanceSessionCount >
                                                0 ? (
                                                    <span>
                                                        {
                                                            event.attendanceSessionCount
                                                        }{' '}
                                                        sessions
                                                    </span>
                                                ) : null}
                                            </div>
                                        </div>

                                        <Button asChild variant="outline">
                                            <Link
                                                href={eventsShow({
                                                    event: event.id,
                                                })}
                                                prefetch
                                            >
                                                View event
                                                <ArrowRight />
                                            </Link>
                                        </Button>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <AdminEmptyState
                                icon={CalendarClock}
                                title="No event records yet"
                                description={
                                    can.manageEvents
                                        ? 'Add the first event to start building the church calendar and link attendance context later.'
                                        : 'Event records will appear here once an authorized staff user adds them to the calendar.'
                                }
                                action={
                                    can.manageEvents ? (
                                        <Button asChild>
                                            <Link
                                                href={eventsCreate()}
                                                prefetch
                                            >
                                                <Plus />
                                                Add event
                                            </Link>
                                        </Button>
                                    ) : null
                                }
                            />
                        )}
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
