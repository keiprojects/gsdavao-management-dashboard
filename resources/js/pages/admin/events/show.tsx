import { Head, Link } from '@inertiajs/react';
import {
    ArrowLeft,
    CalendarClock,
    MapPin,
    Pencil,
    UserSquare2,
} from 'lucide-react';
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
import { show as attendanceShow } from '@/routes/attendance';
import { edit as eventsEdit, index as eventsIndex } from '@/routes/events';
import type { EventShowPageProps } from '@/types';

export default function EventShow({
    event,
    attendanceSessions,
    status,
}: EventShowPageProps) {
    const can = useAdminCapabilities();

    return (
        <>
            <Head title={event.name} />

            <div className="flex flex-1 flex-col gap-6 overflow-x-auto p-4 md:p-6">
                <section className="overflow-hidden rounded-lg border bg-gradient-to-br from-sky-50 via-background to-rose-50 shadow-sm dark:from-sky-950/20 dark:via-background dark:to-rose-950/20">
                    <div className="grid gap-6 px-6 py-8 md:px-8 xl:grid-cols-[minmax(0,1fr)_320px]">
                        <div className="space-y-4">
                            <div className="space-y-3">
                                <h1 className="text-3xl font-semibold tracking-tight">
                                    {event.name}
                                </h1>
                                <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm text-muted-foreground">
                                    <span>{event.ministry}</span>
                                    {event.startsAtDisplay ? (
                                        <span>{event.startsAtDisplay}</span>
                                    ) : null}
                                </div>
                                {event.notes ? (
                                    <p className="max-w-3xl text-sm leading-6 text-muted-foreground md:text-base">
                                        {event.notes}
                                    </p>
                                ) : null}
                            </div>

                            <div className="flex flex-wrap gap-3">
                                {can.manageEvents ? (
                                    <Button asChild>
                                        <Link
                                            href={eventsEdit({
                                                event: event.id,
                                            })}
                                            prefetch
                                        >
                                            <Pencil />
                                            Edit event
                                        </Link>
                                    </Button>
                                ) : null}
                                <Button asChild variant="outline">
                                    <Link href={eventsIndex()} prefetch>
                                        <ArrowLeft />
                                        Return to events
                                    </Link>
                                </Button>
                            </div>
                        </div>

                        <Card className="border-white/70 bg-white/85 py-0 shadow-sm dark:border-white/10 dark:bg-black/20">
                            <CardHeader>
                                <CardTitle>Attendance context</CardTitle>
                                <CardDescription>
                                    Sessions linked to this event.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-3 text-sm text-foreground/80">
                                <div className="rounded-lg border bg-muted/40 p-4">
                                    <div className="text-3xl font-semibold tracking-tight text-foreground">
                                        {event.attendanceSessionCount}
                                    </div>
                                    <div className="mt-1 text-muted-foreground">
                                        linked sessions
                                    </div>
                                </div>
                                <div className="rounded-lg border bg-muted/40 p-4">
                                    Updated {event.updatedAt ?? 'Unknown'}
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </section>

                {status ? (
                    <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900 dark:border-emerald-900/60 dark:bg-emerald-950/30 dark:text-emerald-100">
                        {status}
                    </div>
                ) : null}

                <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
                    <Card className="py-0">
                        <CardHeader>
                            <CardTitle>Linked attendance sessions</CardTitle>
                            <CardDescription>
                                Attendance records that reference this event.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="grid gap-4">
                            {attendanceSessions.length > 0 ? (
                                attendanceSessions.map((session) => (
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
                                                    <span>
                                                        {session.memberCount}{' '}
                                                        members
                                                    </span>
                                                    <span>
                                                        {session.guestCount}{' '}
                                                        guests
                                                    </span>
                                                    <span>
                                                        {
                                                            session.totalAttendance
                                                        }{' '}
                                                        total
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
                                                </Link>
                                            </Button>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="rounded-lg border border-dashed bg-muted/20 p-8 text-sm leading-6 text-muted-foreground">
                                    No attendance sessions are linked to this
                                    event yet.
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    <Card className="py-0">
                        <CardHeader>
                            <CardTitle>Event details</CardTitle>
                            <CardDescription>
                                Schedule and location reference.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4 text-sm text-foreground/80">
                            <div className="rounded-lg border bg-muted/40 p-4">
                                <div className="mb-2 flex items-center gap-2 font-medium">
                                    <CalendarClock className="size-4" />
                                    Schedule
                                </div>
                                <p>Starts: {event.startsAtDisplay}</p>
                                <p>
                                    Ends: {event.endsAtDisplay ?? 'Unavailable'}
                                </p>
                            </div>

                            <div className="rounded-lg border bg-muted/40 p-4">
                                <div className="mb-2 flex items-center gap-2 font-medium">
                                    <MapPin className="size-4" />
                                    Location
                                </div>
                                <p>{event.location ?? 'Unavailable'}</p>
                            </div>

                            <div className="rounded-lg border bg-muted/40 p-4">
                                <div className="mb-2 font-medium">
                                    Record dates
                                </div>
                                <p>Created: {event.createdAt ?? 'Unknown'}</p>
                                <p>Updated: {event.updatedAt ?? 'Unknown'}</p>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </>
    );
}

EventShow.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: dashboard() },
        { title: 'Events', href: eventsIndex() },
        { title: 'Event details', href: eventsIndex() },
    ],
};
