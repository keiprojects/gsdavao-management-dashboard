import { Form, Head, Link } from '@inertiajs/react';
import {
    ArrowLeft,
    CalendarDays,
    Plus,
    Save,
    UserRound,
    Users,
    UserSquare2,
} from 'lucide-react';
import AttendanceController from '@/actions/App/Http/Controllers/Admin/AttendanceController';
import { AdminStatsCard, AdminStatsGrid } from '@/components/admin/stats-card';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAdminCapabilities } from '@/hooks/use-admin-capabilities';
import { dashboard } from '@/routes';
import {
    create as attendanceCreate,
    index as attendanceIndex,
} from '@/routes/attendance';
import { show as eventsShow } from '@/routes/events';
import { show as membersShow } from '@/routes/members';
import type { AttendanceShowPageProps } from '@/types';

export default function AttendanceShow({
    session,
    availableMembers,
    status,
}: AttendanceShowPageProps) {
    const can = useAdminCapabilities();

    return (
        <>
            <Head title={session.name} />

            <div className="flex flex-1 flex-col gap-6 overflow-x-auto p-4 md:p-6">
                <section className="overflow-hidden rounded-lg border bg-gradient-to-br from-lime-50 via-background to-cyan-50 shadow-sm dark:from-lime-950/20 dark:via-background dark:to-cyan-950/20">
                    <div className="grid gap-6 px-6 py-8 md:px-8 xl:grid-cols-[minmax(0,1fr)_320px]">
                        <div className="space-y-4">
                            <div className="space-y-3">
                                <h1 className="text-3xl font-semibold tracking-tight">
                                    {session.name}
                                </h1>
                                <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm text-muted-foreground">
                                    <span>{session.sessionTypeLabel}</span>
                                    {session.sessionDate ? (
                                        <span>{session.sessionDate}</span>
                                    ) : null}
                                </div>
                                <p className="max-w-3xl text-sm leading-6 text-muted-foreground md:text-base">
                                    {session.sessionTypeDescription}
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
                                            Add another session
                                        </Link>
                                    </Button>
                                ) : null}
                                {session.event ? (
                                    <Button asChild variant="outline">
                                        <Link
                                            href={eventsShow({
                                                event: session.event.id,
                                            })}
                                            prefetch
                                        >
                                            <CalendarDays />
                                            View event
                                        </Link>
                                    </Button>
                                ) : null}
                                <Button asChild variant="outline">
                                    <Link href={attendanceIndex()} prefetch>
                                        <ArrowLeft />
                                        Return to attendance
                                    </Link>
                                </Button>
                            </div>
                        </div>

                        <Card className="border-white/70 bg-white/85 shadow-sm dark:border-white/10 dark:bg-black/20">
                            <CardHeader>
                                <CardTitle>Session total</CardTitle>
                                <CardDescription>
                                    Member rows plus guest count.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-3 text-sm text-foreground/80">
                                <div className="rounded-lg border bg-muted/40 p-4">
                                    <div className="text-3xl font-semibold tracking-tight text-foreground">
                                        {session.totalAttendance}
                                    </div>
                                    <div className="mt-1 text-muted-foreground">
                                        total attendees
                                    </div>
                                </div>
                                <div className="rounded-lg border bg-muted/40 p-4">
                                    Updated {session.updatedAt ?? 'Unknown'}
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

                <AdminStatsGrid className="md:grid-cols-3 xl:grid-cols-3">
                    <AdminStatsCard
                        title="Members"
                        value={session.memberCount}
                        status={session.memberCount > 0 ? 'within' : 'observe'}
                        range={
                            session.memberCount > 0
                                ? 'Members recorded'
                                : 'No members yet'
                        }
                        icon={UserRound}
                    />
                    <AdminStatsCard
                        title="Guests"
                        value={session.guestCount}
                        status={session.guestCount > 0 ? 'within' : 'observe'}
                        range={
                            session.guestCount > 0
                                ? 'Guests recorded'
                                : 'No guests yet'
                        }
                        icon={Users}
                    />
                    <AdminStatsCard
                        title="Total"
                        value={session.totalAttendance}
                        status={
                            session.totalAttendance > 0 ? 'within' : 'unknown'
                        }
                        range={
                            session.totalAttendance > 0
                                ? 'Attendance recorded'
                                : 'Awaiting entries'
                        }
                        icon={UserSquare2}
                    />
                </AdminStatsGrid>

                <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
                    <Card>
                        <CardHeader>
                            <CardTitle>Recorded members</CardTitle>
                            <CardDescription>
                                Members marked present for this attendance
                                session.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="grid gap-4">
                            {session.recordedMembers.length > 0 ? (
                                session.recordedMembers.map((member) => (
                                    <div
                                        key={`${member.id}-${member.fullName}`}
                                        className="rounded-lg border bg-muted/25 p-4"
                                    >
                                        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                                            <div className="space-y-2">
                                                <div className="flex items-center gap-3">
                                                    <div className="flex size-10 items-center justify-center rounded-lg bg-background shadow-sm">
                                                        <UserRound className="size-5 text-muted-foreground" />
                                                    </div>
                                                    <div>
                                                        <h2 className="font-semibold">
                                                            {member.fullName}
                                                        </h2>
                                                        {member.membershipStatusLabel ? (
                                                            <p className="text-sm text-muted-foreground">
                                                                {
                                                                    member.membershipStatusLabel
                                                                }
                                                            </p>
                                                        ) : null}
                                                    </div>
                                                </div>
                                                <p className="text-sm text-muted-foreground">
                                                    {member.householdName
                                                        ? `Household: ${member.householdName}`
                                                        : 'Household unassigned'}
                                                </p>
                                            </div>

                                            {member.id ? (
                                                <Button
                                                    asChild
                                                    variant="outline"
                                                >
                                                    <Link
                                                        href={membersShow({
                                                            member: member.id,
                                                        })}
                                                        prefetch
                                                    >
                                                        Open member
                                                    </Link>
                                                </Button>
                                            ) : null}
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="rounded-lg border border-dashed bg-muted/20 p-8 text-sm leading-6 text-muted-foreground">
                                    No member attendance has been recorded for
                                    this session yet.
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    <div className="grid gap-6">
                        <SessionNotes
                            notes={session.notes}
                            createdAt={session.createdAt}
                            event={session.event}
                        />

                        <EntryForm
                            canManageAttendance={can.manageAttendance}
                            sessionId={session.id}
                            guestCount={session.guestCount}
                            members={availableMembers}
                        />
                    </div>
                </div>
            </div>
        </>
    );
}

function SessionNotes({
    notes,
    createdAt,
    event,
}: {
    notes: string | null;
    createdAt: string | null;
    event: AttendanceShowPageProps['session']['event'];
}) {
    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <CalendarDays className="size-5" />
                    Session notes
                </CardTitle>
                <CardDescription>
                    Operational context for this attendance record.
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 text-sm text-foreground/80">
                <div className="rounded-lg border bg-muted/40 p-4">
                    {notes ?? 'No notes for this session.'}
                </div>
                <div className="rounded-lg border bg-muted/40 p-4">
                    Created {createdAt ?? 'Unknown'}
                </div>
                <div className="rounded-lg border bg-muted/40 p-4">
                    <div className="mb-1 font-medium text-foreground">
                        Related event
                    </div>
                    {event
                        ? `${event.name} | ${event.ministry} | ${event.startsAtDisplay}`
                        : 'No related event.'}
                </div>
            </CardContent>
        </Card>
    );
}

function EntryForm({
    canManageAttendance,
    sessionId,
    guestCount,
    members,
}: {
    canManageAttendance: boolean;
    sessionId: number;
    guestCount: number;
    members: AttendanceShowPageProps['availableMembers'];
}) {
    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <UserSquare2 className="size-5" />
                    Record entries
                </CardTitle>
                <CardDescription>
                    Update member check-ins and guest count for this session.
                </CardDescription>
            </CardHeader>
            <CardContent>
                {canManageAttendance ? (
                    <Form
                        {...AttendanceController.updateEntries.form({
                            attendanceSession: sessionId,
                        })}
                        options={{ preserveScroll: true }}
                        className="space-y-6"
                    >
                        {({ errors, processing }) => (
                            <>
                                <div className="space-y-2">
                                    <Label htmlFor="guest_count">Guests</Label>
                                    <Input
                                        id="guest_count"
                                        name="guest_count"
                                        type="number"
                                        min="0"
                                        defaultValue={guestCount}
                                        aria-invalid={
                                            errors.guest_count
                                                ? true
                                                : undefined
                                        }
                                    />
                                    <InputError message={errors.guest_count} />
                                </div>

                                <div className="space-y-3">
                                    <div className="flex items-center gap-2 text-sm font-medium">
                                        <Users className="size-4" />
                                        Members present
                                    </div>
                                    <InputError message={errors.member_ids} />

                                    <div className="grid max-h-[420px] gap-3 overflow-y-auto rounded-lg border bg-muted/20 p-3">
                                        {members.length > 0 ? (
                                            members.map((member) => (
                                                <label
                                                    key={member.id}
                                                    className="flex cursor-pointer items-start gap-3 rounded-lg border bg-background p-3 text-sm transition hover:border-primary/40"
                                                >
                                                    <input
                                                        type="checkbox"
                                                        name="member_ids[]"
                                                        value={member.id}
                                                        defaultChecked={
                                                            member.isRecorded
                                                        }
                                                        className="mt-1 size-4 rounded border-input"
                                                    />
                                                    <span>
                                                        <span className="block font-medium">
                                                            {member.fullName}
                                                        </span>
                                                        <span className="block text-muted-foreground">
                                                            {
                                                                member.membershipStatusLabel
                                                            }
                                                            {member.householdName
                                                                ? ` | ${member.householdName}`
                                                                : ' | Unassigned'}
                                                        </span>
                                                    </span>
                                                </label>
                                            ))
                                        ) : (
                                            <div className="rounded-lg border border-dashed bg-muted/20 p-4 text-sm text-muted-foreground">
                                                Add member records before
                                                recording member attendance.
                                            </div>
                                        )}
                                    </div>
                                </div>

                                <Button disabled={processing}>
                                    <Save />
                                    Save entries
                                </Button>
                            </>
                        )}
                    </Form>
                ) : (
                    <div className="rounded-lg border bg-muted/40 p-4 text-sm text-muted-foreground">
                        This account can review attendance, but cannot update
                        entries.
                    </div>
                )}
            </CardContent>
        </Card>
    );
}

AttendanceShow.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: dashboard() },
        { title: 'Attendance', href: attendanceIndex() },
        { title: 'Session details', href: attendanceIndex() },
    ],
};
