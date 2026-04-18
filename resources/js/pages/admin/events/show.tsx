import { Form, Head, Link } from '@inertiajs/react';
import {
    ArrowLeft,
    CalendarClock,
    MapPin,
    Pencil,
    Save,
    Search,
    UserSquare2,
    Users,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import EventVolunteerAssignmentController from '@/actions/App/Http/Controllers/Admin/EventVolunteerAssignmentController';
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
import { show as attendanceShow } from '@/routes/attendance';
import { edit as eventsEdit, index as eventsIndex } from '@/routes/events';
import type {
    AssignmentStatusOption,
    EventShowPageProps,
    EventVolunteerAssignment,
    EventVolunteerAssignmentGroup,
    EventVolunteerOption,
} from '@/types';

const selectClassName =
    'border-input focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:border-destructive dark:bg-input/30 flex h-10 w-full rounded-md border bg-background px-3 py-2 text-sm shadow-xs outline-none transition-[color,box-shadow] focus-visible:ring-[3px]';

export default function EventShow({
    event,
    attendanceSessions,
    volunteerAssignments,
    volunteerAssignmentGroups,
    volunteerOptions,
    assignmentStatuses,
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
                                    <span>{event.eventTypeLabel}</span>
                                    {event.ministryId ? (
                                        <span>{event.ministry}</span>
                                    ) : null}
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

                        <Card className="border-white/70 bg-white/85 shadow-sm dark:border-white/10 dark:bg-black/20">
                            <CardHeader>
                                <CardTitle>Event activity</CardTitle>
                                <CardDescription>
                                    Attendance and serving context.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-3 text-sm text-foreground/80">
                                <div className="grid grid-cols-2 gap-3">
                                    <div className="rounded-lg border bg-muted/40 p-4">
                                        <div className="text-2xl font-semibold tracking-tight text-foreground">
                                            {event.attendanceSessionCount}
                                        </div>
                                        <div className="mt-1 text-muted-foreground">
                                            sessions
                                        </div>
                                    </div>
                                    <div className="rounded-lg border bg-muted/40 p-4">
                                        <div className="text-2xl font-semibold tracking-tight text-foreground">
                                            {event.volunteerAssignmentCount}
                                        </div>
                                        <div className="mt-1 text-muted-foreground">
                                            volunteers
                                        </div>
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

                <VolunteerAssignmentsCard
                    canManageMinistries={can.manageMinistries}
                    eventId={event.id}
                    volunteerOptions={volunteerOptions}
                    volunteerAssignments={volunteerAssignments}
                    volunteerAssignmentGroups={volunteerAssignmentGroups}
                    assignmentStatuses={assignmentStatuses}
                />

                <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
                    <Card>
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

                    <div className="grid gap-6">
                        <Card>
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
                                        Ends:{' '}
                                        {event.endsAtDisplay ?? 'Unavailable'}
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
                                    <p>
                                        Created:{' '}
                                        {event.createdAt ?? 'Unknown'}
                                    </p>
                                    <p>
                                        Updated:{' '}
                                        {event.updatedAt ?? 'Unknown'}
                                    </p>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </>
    );
}

function VolunteerAssignmentsCard({
    canManageMinistries,
    eventId,
    volunteerOptions,
    volunteerAssignments,
    volunteerAssignmentGroups,
    assignmentStatuses,
}: {
    canManageMinistries: boolean;
    eventId: number;
    volunteerOptions: EventVolunteerOption[];
    volunteerAssignments: EventVolunteerAssignment[];
    volunteerAssignmentGroups: EventVolunteerAssignmentGroup[];
    assignmentStatuses: AssignmentStatusOption[];
}) {
    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <Users className="size-5" />
                    Volunteer assignments
                </CardTitle>
                <CardDescription>
                    Search rostered ministry members, add a serving role, and
                    update assignment status.
                </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-6 xl:grid-cols-[minmax(0,420px)_minmax(0,1fr)]">
                <AddVolunteerForm
                    canManageMinistries={canManageMinistries}
                    eventId={eventId}
                    volunteerOptions={volunteerOptions}
                    volunteerAssignments={volunteerAssignments}
                />

                <AssignmentList
                    canManageMinistries={canManageMinistries}
                    eventId={eventId}
                    groups={volunteerAssignmentGroups}
                    statuses={assignmentStatuses}
                />
            </CardContent>
        </Card>
    );
}

function AddVolunteerForm({
    canManageMinistries,
    eventId,
    volunteerOptions,
    volunteerAssignments,
}: {
    canManageMinistries: boolean;
    eventId: number;
    volunteerOptions: EventVolunteerOption[];
    volunteerAssignments: EventVolunteerAssignment[];
}) {
    const ministryOptions = useMemo(() => {
        const ministries = new Map<number, string>();

        volunteerOptions.forEach((option) => {
            ministries.set(option.ministryId, option.ministryName);
        });

        return Array.from(ministries.entries()).map(([id, name]) => ({
            id,
            name,
        }));
    }, [volunteerOptions]);
    const [selectedMinistryId, setSelectedMinistryId] = useState<number | null>(
        ministryOptions[0]?.id ?? null,
    );
    const assignableMembers = useMemo(() => {
        if (selectedMinistryId === null) {
            return [];
        }

        const assigned = new Set(
            volunteerAssignments
                .filter(
                    (assignment) =>
                        assignment.ministryId === selectedMinistryId,
                )
                .map((assignment) => assignment.memberId),
        );

        return volunteerOptions.filter(
            (member) =>
                member.ministryId === selectedMinistryId &&
                !assigned.has(member.id),
        );
    }, [selectedMinistryId, volunteerAssignments, volunteerOptions]);
    const [search, setSearch] = useState('');
    const [selectedMemberId, setSelectedMemberId] = useState<number | null>(
        assignableMembers[0]?.id ?? null,
    );
    const selectedMember = assignableMembers.find(
        (member) => member.id === selectedMemberId,
    );
    const filteredMembers = useMemo(() => {
        const normalizedSearch = search.trim().toLowerCase();

        if (normalizedSearch === '') {
            return assignableMembers;
        }

        return assignableMembers.filter((member) =>
            member.fullName.toLowerCase().includes(normalizedSearch),
        );
    }, [assignableMembers, search]);

    useEffect(() => {
        if (
            selectedMinistryId === null ||
            !ministryOptions.some((ministry) => ministry.id === selectedMinistryId)
        ) {
            setSelectedMinistryId(ministryOptions[0]?.id ?? null);
        }
    }, [ministryOptions, selectedMinistryId]);

    useEffect(() => {
        if (
            selectedMemberId === null ||
            !assignableMembers.some((member) => member.id === selectedMemberId)
        ) {
            setSelectedMemberId(assignableMembers[0]?.id ?? null);
        }
    }, [assignableMembers, selectedMemberId]);

    if (!canManageMinistries) {
        return (
            <div className="rounded-lg border bg-muted/40 p-4 text-sm text-muted-foreground">
                This account can review assignments, but cannot schedule
                volunteers.
            </div>
        );
    }

    return (
        <Form
            {...EventVolunteerAssignmentController.store.form({
                event: eventId,
            })}
            options={{ preserveScroll: true }}
            className="space-y-4 rounded-lg border bg-muted/20 p-4"
        >
            {({ errors, processing }) => (
                <>
                    <input
                        type="hidden"
                        name="ministry_id"
                        value={selectedMinistryId ?? ''}
                    />
                    <input
                        type="hidden"
                        name="member_id"
                        value={selectedMemberId ?? ''}
                    />

                    <div className="space-y-2">
                        <Label htmlFor="ministry_id">Ministry</Label>
                        <select
                            id="ministry_id"
                            value={selectedMinistryId ?? ''}
                            onChange={(event) => {
                                setSelectedMinistryId(Number(event.target.value));
                                setSearch('');
                            }}
                            className={selectClassName}
                            disabled={ministryOptions.length === 0}
                        >
                            {ministryOptions.map((ministry) => (
                                <option key={ministry.id} value={ministry.id}>
                                    {ministry.name}
                                </option>
                            ))}
                        </select>
                        <InputError message={errors.ministry_id} />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="volunteer_search">
                            Search volunteers
                        </Label>
                        <div className="relative">
                            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                            <Input
                                id="volunteer_search"
                                value={search}
                                onChange={(event) =>
                                    setSearch(event.target.value)
                                }
                                placeholder="Search by member name"
                                className="pl-9"
                                disabled={assignableMembers.length === 0}
                            />
                        </div>
                        <InputError message={errors.member_id} />
                    </div>

                    <div className="grid max-h-72 gap-2 overflow-y-auto rounded-lg border bg-background p-2">
                        {volunteerOptions.length === 0 ? (
                            <div className="rounded-md border border-dashed bg-muted/20 p-4 text-sm text-muted-foreground">
                                Add members to ministry rosters before
                                scheduling this event.
                            </div>
                        ) : assignableMembers.length === 0 ? (
                            <div className="rounded-md border border-dashed bg-muted/20 p-4 text-sm text-muted-foreground">
                                Every rostered member in this ministry is
                                already assigned to this event.
                            </div>
                        ) : filteredMembers.length > 0 ? (
                            filteredMembers.map((member) => (
                                <button
                                    key={member.id}
                                    type="button"
                                    onClick={() => setSelectedMemberId(member.id)}
                                    className={`rounded-md border px-3 py-2 text-left text-sm transition ${
                                        selectedMemberId === member.id
                                            ? 'border-primary bg-primary/10 text-foreground'
                                            : 'bg-background hover:bg-muted/50'
                                    }`}
                                >
                                    <span className="block font-medium">
                                        {member.fullName}
                                    </span>
                                    {selectedMemberId === member.id ? (
                                        <span className="text-xs text-muted-foreground">
                                            Selected
                                        </span>
                                    ) : null}
                                </button>
                            ))
                        ) : (
                            <div className="rounded-md border border-dashed bg-muted/20 p-4 text-sm text-muted-foreground">
                                No roster members match that search.
                            </div>
                        )}
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="serving_role">Serving role</Label>
                        <Input
                            id="serving_role"
                            name="serving_role"
                            placeholder="Usher, vocalist, teacher"
                            disabled={!selectedMember}
                        />
                        <InputError message={errors.serving_role} />
                    </div>

                    <Button
                        disabled={
                            processing ||
                            selectedMember === undefined
                        }
                    >
                        <Users />
                        Add volunteer
                    </Button>
                </>
            )}
        </Form>
    );
}

function AssignmentList({
    canManageMinistries,
    eventId,
    groups,
    statuses,
}: {
    canManageMinistries: boolean;
    eventId: number;
    groups: EventVolunteerAssignmentGroup[];
    statuses: AssignmentStatusOption[];
}) {
    if (groups.length === 0) {
        return (
            <div className="rounded-lg border border-dashed bg-muted/20 p-8 text-sm leading-6 text-muted-foreground">
                No volunteers are assigned to this event yet.
            </div>
        );
    }

    return (
        <div className="grid gap-4">
            {groups.map((group) => (
                <section key={group.id} className="grid gap-3">
                    <div className="flex items-center justify-between gap-3">
                        <h2 className="font-semibold">{group.name}</h2>
                        <span className="text-sm text-muted-foreground">
                            {group.assignmentCount} assigned
                        </span>
                    </div>
                    {group.assignments.map((assignment) => (
                        <Form
                            key={assignment.id}
                            {...EventVolunteerAssignmentController.update.form({
                                event: eventId,
                                volunteerAssignment: assignment.id,
                            })}
                            options={{ preserveScroll: true }}
                            className="grid gap-3 rounded-lg border bg-muted/20 p-4 lg:grid-cols-[minmax(0,1fr)_220px_180px_auto] lg:items-end"
                        >
                            {({ errors, processing }) => (
                                <>
                                    <div className="space-y-1 self-center">
                                        <div className="font-medium">
                                            {assignment.memberName}
                                        </div>
                                        <div className="text-sm text-muted-foreground">
                                            {assignment.ministryName}
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Serving role</Label>
                                        <Input
                                            name="serving_role"
                                            defaultValue={
                                                assignment.servingRole
                                            }
                                            disabled={!canManageMinistries}
                                        />
                                        <InputError
                                            message={errors.serving_role}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Status</Label>
                                        <select
                                            name="status"
                                            defaultValue={assignment.status}
                                            className={selectClassName}
                                            disabled={!canManageMinistries}
                                        >
                                            {statuses.map((status) => (
                                                <option
                                                    key={status.value}
                                                    value={status.value}
                                                >
                                                    {status.label}
                                                </option>
                                            ))}
                                        </select>
                                        <InputError message={errors.status} />
                                    </div>
                                    {canManageMinistries ? (
                                        <Button
                                            disabled={processing}
                                            variant="outline"
                                        >
                                            <Save />
                                            Update
                                        </Button>
                                    ) : (
                                        <div className="text-sm text-muted-foreground">
                                            {assignment.statusLabel}
                                        </div>
                                    )}
                                </>
                            )}
                        </Form>
                    ))}
                </section>
            ))}
        </div>
    );
}

EventShow.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: dashboard() },
        { title: 'Events', href: eventsIndex() },
        { title: 'Event details', href: eventsIndex() },
    ],
};
