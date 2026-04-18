import { Form, Head, Link } from '@inertiajs/react';
import {
    ArrowLeft,
    CalendarClock,
    CalendarDays,
    Pencil,
    Plus,
    Save,
    Users,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import EventVolunteerAssignmentController from '@/actions/App/Http/Controllers/Admin/EventVolunteerAssignmentController';
import MinistryMemberController from '@/actions/App/Http/Controllers/Admin/MinistryMemberController';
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
import { create as eventsCreate, show as eventsShow } from '@/routes/events';
import {
    edit as ministriesEdit,
    index as ministriesIndex,
} from '@/routes/ministries';
import type {
    MinistryRosterMember,
    MinistryScheduleEvent,
    MinistryShowPageProps,
} from '@/types';

const selectClassName =
    'border-input focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:border-destructive dark:bg-input/30 flex h-10 w-full rounded-md border bg-background px-3 py-2 text-sm shadow-xs outline-none transition-[color,box-shadow] focus-visible:ring-[3px]';

type RosterDraft = {
    memberId: number;
    role: string;
    joinedAt: string;
};

const rosterDraftFromMember = (member: MinistryRosterMember): RosterDraft => ({
    memberId: member.id,
    role: member.role,
    joinedAt: member.joinedAt ?? '',
});

export default function MinistryShow({
    ministry,
    members,
    availableMembers,
    membershipRoles,
    events,
    assignments,
    schedule,
    status,
}: MinistryShowPageProps) {
    const can = useAdminCapabilities();
    const [roster, setRoster] = useState<RosterDraft[]>(
        members.map(rosterDraftFromMember),
    );
    const assignedMemberIds = useMemo(
        () => new Set(roster.map((member) => member.memberId)),
        [roster],
    );

    const addRosterMember = () => {
        const nextMember = availableMembers.find(
            (member) => !assignedMemberIds.has(member.id),
        );

        if (!nextMember) {
            return;
        }

        setRoster((current) => [
            ...current,
            {
                memberId: nextMember.id,
                role: membershipRoles[0]?.value ?? 'member',
                joinedAt: '',
            },
        ]);
    };

    return (
        <>
            <Head title={ministry.name} />

            <div className="flex flex-1 flex-col gap-6 overflow-x-auto p-4 md:p-6">
                <section className="overflow-hidden rounded-lg border bg-gradient-to-br from-emerald-50 via-background to-sky-50 shadow-sm dark:from-emerald-950/20 dark:via-background dark:to-sky-950/20">
                    <div className="grid gap-6 px-6 py-8 md:px-8 xl:grid-cols-[minmax(0,1fr)_320px]">
                        <div className="space-y-4">
                            <div className="space-y-3">
                                <h1 className="text-3xl font-semibold tracking-tight">
                                    {ministry.name}
                                </h1>
                                <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm text-muted-foreground">
                                    <span>{ministry.statusLabel}</span>
                                    {ministry.leaderName ? (
                                        <span>{ministry.leaderName}</span>
                                    ) : null}
                                    {ministry.contactEmail ? (
                                        <span>{ministry.contactEmail}</span>
                                    ) : null}
                                </div>
                                {ministry.description ? (
                                    <p className="max-w-3xl text-sm leading-6 text-muted-foreground md:text-base">
                                        {ministry.description}
                                    </p>
                                ) : null}
                            </div>

                            <div className="flex flex-wrap gap-3">
                                {can.manageMinistries ? (
                                    <Button asChild>
                                        <Link
                                            href={ministriesEdit({
                                                ministry: ministry.id,
                                            })}
                                            prefetch
                                        >
                                            <Pencil />
                                            Edit ministry
                                        </Link>
                                    </Button>
                                ) : null}
                                <Button asChild variant="outline">
                                    <Link href={ministriesIndex()} prefetch>
                                        <ArrowLeft />
                                        Return to ministries
                                    </Link>
                                </Button>
                            </div>
                        </div>

                        <Card className="border-white/70 bg-white/85 shadow-sm dark:border-white/10 dark:bg-black/20">
                            <CardHeader>
                                <CardTitle>Ministry activity</CardTitle>
                                <CardDescription>
                                    Roster, events, and serving assignments.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="grid gap-3 text-sm">
                                <div className="rounded-lg border bg-muted/40 p-4">
                                    <div className="text-3xl font-semibold tracking-tight">
                                        {ministry.memberCount}
                                    </div>
                                    <div className="text-muted-foreground">
                                        roster members
                                    </div>
                                </div>
                                <div className="grid grid-cols-2 gap-3">
                                    <div className="rounded-lg border bg-muted/40 p-4">
                                        <div className="font-semibold">
                                            {ministry.eventCount}
                                        </div>
                                        <div className="text-muted-foreground">
                                            events
                                        </div>
                                    </div>
                                    <div className="rounded-lg border bg-muted/40 p-4">
                                        <div className="font-semibold">
                                            {ministry.assignmentCount}
                                        </div>
                                        <div className="text-muted-foreground">
                                            assignments
                                        </div>
                                    </div>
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

                <ServingCalendarCard
                    canManageEvents={can.manageEvents}
                    canManageMinistries={can.manageMinistries}
                    ministryId={ministry.id}
                    rosterMembers={members}
                    schedule={schedule}
                />

                <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
                    <Card>
                        <CardHeader>
                            <CardTitle>Roster</CardTitle>
                            <CardDescription>
                                Members who can be scheduled for this ministry.
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            {can.manageMinistries ? (
                                <Form
                                    {...MinistryMemberController.update.form({
                                        ministry: ministry.id,
                                    })}
                                    options={{ preserveScroll: true }}
                                    className="space-y-4"
                                >
                                    {({ errors, processing }) => (
                                        <>
                                            <div className="space-y-3">
                                                {roster.map((member, index) => (
                                                    <div
                                                        key={`${member.memberId}-${index}`}
                                                        className="grid gap-3 rounded-lg border bg-muted/20 p-4 md:grid-cols-[minmax(0,1fr)_150px_160px_auto]"
                                                    >
                                                        <div className="space-y-2">
                                                            <Label>
                                                                Member
                                                            </Label>
                                                            <select
                                                                className={
                                                                    selectClassName
                                                                }
                                                                name={`members[${index}][member_id]`}
                                                                value={
                                                                    member.memberId
                                                                }
                                                                onChange={(
                                                                    event,
                                                                ) =>
                                                                    setRoster(
                                                                        (
                                                                            current,
                                                                        ) =>
                                                                            current.map(
                                                                                (
                                                                                    item,
                                                                                    itemIndex,
                                                                                ) =>
                                                                                    itemIndex ===
                                                                                    index
                                                                                        ? {
                                                                                              ...item,
                                                                                              memberId:
                                                                                                  Number(
                                                                                                      event
                                                                                                          .target
                                                                                                          .value,
                                                                                                  ),
                                                                                          }
                                                                                        : item,
                                                                            ),
                                                                    )
                                                                }
                                                            >
                                                                {availableMembers.map(
                                                                    (option) => (
                                                                        <option
                                                                            key={
                                                                                option.id
                                                                            }
                                                                            value={
                                                                                option.id
                                                                            }
                                                                            disabled={
                                                                                assignedMemberIds.has(
                                                                                    option.id,
                                                                                ) &&
                                                                                option.id !==
                                                                                    member.memberId
                                                                            }
                                                                        >
                                                                            {
                                                                                option.fullName
                                                                            }
                                                                        </option>
                                                                    ),
                                                                )}
                                                            </select>
                                                        </div>
                                                        <div className="space-y-2">
                                                            <Label>Role</Label>
                                                            <select
                                                                className={
                                                                    selectClassName
                                                                }
                                                                name={`members[${index}][role]`}
                                                                value={
                                                                    member.role
                                                                }
                                                                onChange={(
                                                                    event,
                                                                ) =>
                                                                    setRoster(
                                                                        (
                                                                            current,
                                                                        ) =>
                                                                            current.map(
                                                                                (
                                                                                    item,
                                                                                    itemIndex,
                                                                                ) =>
                                                                                    itemIndex ===
                                                                                    index
                                                                                        ? {
                                                                                              ...item,
                                                                                              role: event
                                                                                                  .target
                                                                                                  .value,
                                                                                          }
                                                                                        : item,
                                                                            ),
                                                                    )
                                                                }
                                                            >
                                                                {membershipRoles.map(
                                                                    (role) => (
                                                                        <option
                                                                            key={
                                                                                role.value
                                                                            }
                                                                            value={
                                                                                role.value
                                                                            }
                                                                        >
                                                                            {
                                                                                role.label
                                                                            }
                                                                        </option>
                                                                    ),
                                                                )}
                                                            </select>
                                                        </div>
                                                        <div className="space-y-2">
                                                            <Label>Joined</Label>
                                                            <Input
                                                                type="date"
                                                                name={`members[${index}][joined_at]`}
                                                                value={
                                                                    member.joinedAt
                                                                }
                                                                onChange={(
                                                                    event,
                                                                ) =>
                                                                    setRoster(
                                                                        (
                                                                            current,
                                                                        ) =>
                                                                            current.map(
                                                                                (
                                                                                    item,
                                                                                    itemIndex,
                                                                                ) =>
                                                                                    itemIndex ===
                                                                                    index
                                                                                        ? {
                                                                                              ...item,
                                                                                              joinedAt:
                                                                                                  event
                                                                                                      .target
                                                                                                      .value,
                                                                                          }
                                                                                        : item,
                                                                            ),
                                                                    )
                                                                }
                                                            />
                                                        </div>
                                                        <div className="flex items-end">
                                                            <Button
                                                                type="button"
                                                                variant="outline"
                                                                onClick={() =>
                                                                    setRoster(
                                                                        (
                                                                            current,
                                                                        ) =>
                                                                            current.filter(
                                                                                (
                                                                                    _item,
                                                                                    itemIndex,
                                                                                ) =>
                                                                                    itemIndex !==
                                                                                    index,
                                                                            ),
                                                                    )
                                                                }
                                                            >
                                                                Remove
                                                            </Button>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>

                                            <InputError
                                                message={
                                                    errors.members ??
                                                    errors['members.0.member_id']
                                                }
                                            />

                                            <div className="flex flex-wrap gap-3">
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    onClick={addRosterMember}
                                                    disabled={
                                                        roster.length >=
                                                        availableMembers.length
                                                    }
                                                >
                                                    <Users />
                                                    Add member
                                                </Button>
                                                <Button disabled={processing}>
                                                    <Save />
                                                    Save roster
                                                </Button>
                                            </div>
                                        </>
                                    )}
                                </Form>
                            ) : members.length > 0 ? (
                                <div className="grid gap-3">
                                    {members.map((member) => (
                                        <div
                                            key={member.id}
                                            className="rounded-lg border bg-muted/20 p-4"
                                        >
                                            <div className="font-medium">
                                                {member.fullName}
                                            </div>
                                            <div className="text-sm text-muted-foreground">
                                                {member.roleLabel}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="rounded-lg border border-dashed bg-muted/20 p-8 text-sm leading-6 text-muted-foreground">
                                    No members are assigned to this ministry
                                    yet.
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    <div className="grid gap-6">
                        <Card>
                            <CardHeader>
                                <CardTitle>Recent events</CardTitle>
                                <CardDescription>
                                    Events owned by this ministry.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="grid gap-3">
                                {events.length > 0 ? (
                                    events.map((event) => (
                                        <Link
                                            key={event.id}
                                            href={eventsShow({
                                                event: event.id,
                                            })}
                                            prefetch
                                            className="rounded-lg border bg-muted/20 p-4 transition-colors hover:bg-muted/40"
                                        >
                                            <div className="flex items-center gap-2 font-medium">
                                                <CalendarClock className="size-4" />
                                                {event.name}
                                            </div>
                                            <div className="mt-2 text-sm text-muted-foreground">
                                                {event.startsAtDisplay ??
                                                    'Unscheduled'}
                                            </div>
                                        </Link>
                                    ))
                                ) : (
                                    <div className="rounded-lg border border-dashed bg-muted/20 p-6 text-sm text-muted-foreground">
                                        No events are connected yet.
                                    </div>
                                )}
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle>Assignments</CardTitle>
                                <CardDescription>
                                    Event-level serving commitments.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="grid gap-3">
                                {assignments.length > 0 ? (
                                    assignments.map((assignment) => (
                                        <div
                                            key={assignment.id}
                                            className="rounded-lg border bg-muted/20 p-4"
                                        >
                                            <div className="font-medium">
                                                {assignment.memberName}
                                            </div>
                                            <div className="text-sm text-muted-foreground">
                                                {assignment.servingRole} for{' '}
                                                {assignment.eventName}
                                            </div>
                                            <div className="mt-2 text-xs uppercase text-muted-foreground">
                                                {assignment.statusLabel}
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <div className="rounded-lg border border-dashed bg-muted/20 p-6 text-sm text-muted-foreground">
                                        No volunteer assignments have been
                                        scheduled yet.
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </>
    );
}

function ServingCalendarCard({
    canManageEvents,
    canManageMinistries,
    ministryId,
    rosterMembers,
    schedule,
}: {
    canManageEvents: boolean;
    canManageMinistries: boolean;
    ministryId: number;
    rosterMembers: MinistryRosterMember[];
    schedule: MinistryScheduleEvent[];
}) {
    const monthGroups = useMemo(() => {
        return schedule.reduce<Record<string, MinistryScheduleEvent[]>>(
            (groups, event) => ({
                ...groups,
                [event.monthLabel]: [
                    ...(groups[event.monthLabel] ?? []),
                    event,
                ],
            }),
            {},
        );
    }, [schedule]);

    return (
        <Card>
            <CardHeader className="gap-4 md:flex-row md:items-start md:justify-between">
                <div>
                    <CardTitle className="flex items-center gap-2">
                        <CalendarDays className="size-5" />
                        Serving calendar
                    </CardTitle>
                    <CardDescription>
                        Upcoming ministry events, recent scheduled services,
                        and assigned volunteers.
                    </CardDescription>
                </div>
                {canManageEvents ? (
                    <Button asChild variant="outline">
                        <Link href={eventsCreate()} prefetch>
                            <Plus />
                            Add event
                        </Link>
                    </Button>
                ) : null}
            </CardHeader>
            <CardContent>
                {schedule.length > 0 ? (
                    <div className="grid gap-6">
                        {Object.entries(monthGroups).map(
                            ([monthLabel, monthEvents]) => (
                                <section key={monthLabel} className="grid gap-3">
                                    <h2 className="text-sm font-semibold text-muted-foreground">
                                        {monthLabel}
                                    </h2>
                                    <div className="grid gap-3">
                                        {monthEvents.map((event) => (
                                            <div
                                                key={event.id}
                                                className="grid gap-4 rounded-lg border bg-muted/20 p-4 xl:grid-cols-[96px_minmax(0,1fr)_minmax(260px,360px)]"
                                            >
                                                <div className="flex h-24 w-24 flex-col items-center justify-center rounded-lg border bg-background text-center shadow-sm">
                                                    <span className="text-xs font-medium uppercase text-muted-foreground">
                                                        {event.dayLabel}
                                                    </span>
                                                    <span className="text-2xl font-semibold tracking-tight">
                                                        {event.dateLabel}
                                                    </span>
                                                    <span className="text-xs text-muted-foreground">
                                                        {event.timeLabel}
                                                    </span>
                                                </div>

                                                <div className="min-w-0 space-y-2">
                                                    <Link
                                                        href={eventsShow({
                                                            event: event.id,
                                                        })}
                                                        prefetch
                                                        className="inline-flex items-center gap-2 font-semibold transition-colors hover:text-primary"
                                                    >
                                                        <CalendarClock className="size-4 shrink-0" />
                                                        <span className="truncate">
                                                            {event.name}
                                                        </span>
                                                    </Link>
                                                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
                                                        <span>
                                                            {
                                                                event.startsAtDisplay
                                                            }
                                                        </span>
                                                        {event.location ? (
                                                            <span>
                                                                {event.location}
                                                            </span>
                                                        ) : null}
                                                    </div>
                                                </div>

                                                <div className="grid gap-3">
                                                    {event.assignments.length >
                                                    0 ? (
                                                        event.assignments.map(
                                                            (assignment) => (
                                                                <div
                                                                    key={
                                                                        assignment.id
                                                                    }
                                                                    className="rounded-md border bg-background px-3 py-2 text-sm"
                                                                >
                                                                    <div className="font-medium">
                                                                        {
                                                                            assignment.memberName
                                                                        }
                                                                    </div>
                                                                    <div className="text-muted-foreground">
                                                                        {
                                                                            assignment.servingRole
                                                                        }{' '}
                                                                        -{' '}
                                                                        {
                                                                            assignment.statusLabel
                                                                        }
                                                                    </div>
                                                                </div>
                                                            ),
                                                        )
                                                    ) : (
                                                        <div className="rounded-md border border-dashed bg-background px-3 py-3 text-sm text-muted-foreground">
                                                            No one assigned yet.
                                                        </div>
                                                    )}
                                                    <CalendarAssignmentForm
                                                        canManageMinistries={
                                                            canManageMinistries
                                                        }
                                                        event={event}
                                                        ministryId={ministryId}
                                                        rosterMembers={
                                                            rosterMembers
                                                        }
                                                    />
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </section>
                            ),
                        )}
                    </div>
                ) : (
                    <div className="rounded-lg border border-dashed bg-muted/20 p-8 text-sm leading-6 text-muted-foreground">
                        No events are scheduled for this ministry yet. Add an
                        event first, then assign roster members here.
                    </div>
                )}
            </CardContent>
        </Card>
    );
}

function CalendarAssignmentForm({
    canManageMinistries,
    event,
    ministryId,
    rosterMembers,
}: {
    canManageMinistries: boolean;
    event: MinistryScheduleEvent;
    ministryId: number;
    rosterMembers: MinistryRosterMember[];
}) {
    const assignedMemberIds = new Set(
        event.assignments.map((assignment) => assignment.memberId),
    );
    const availableRosterMembers = rosterMembers.filter(
        (member) => !assignedMemberIds.has(member.id),
    );

    if (!canManageMinistries) {
        return null;
    }

    if (rosterMembers.length === 0) {
        return (
            <div className="rounded-md border border-dashed bg-background px-3 py-3 text-sm text-muted-foreground">
                Add members to the roster before assigning this event.
            </div>
        );
    }

    if (availableRosterMembers.length === 0) {
        return (
            <div className="rounded-md border border-dashed bg-background px-3 py-3 text-sm text-muted-foreground">
                Every roster member is already assigned.
            </div>
        );
    }

    return (
        <Form
            {...EventVolunteerAssignmentController.store.form({
                event: event.id,
            })}
            options={{ preserveScroll: true }}
            resetOnSuccess
            className="grid gap-2 rounded-md border bg-background p-3"
        >
            {({ errors, processing }) => (
                <>
                    <input type="hidden" name="redirect_to" value="ministry" />
                    <input
                        type="hidden"
                        name="ministry_id"
                        value={ministryId}
                    />
                    <div className="space-y-2">
                        <Label>Assign member</Label>
                        <select name="member_id" className={selectClassName}>
                            {availableRosterMembers.map((member) => (
                                <option key={member.id} value={member.id}>
                                    {member.fullName}
                                </option>
                            ))}
                        </select>
                        <InputError message={errors.member_id} />
                    </div>
                    <div className="space-y-2">
                        <Label>Serving role</Label>
                        <Input
                            name="serving_role"
                            placeholder="Stream lead, camera, slides"
                        />
                        <InputError message={errors.serving_role} />
                    </div>
                    <Button disabled={processing} size="sm" variant="outline">
                        <Users />
                        Assign
                    </Button>
                </>
            )}
        </Form>
    );
}

MinistryShow.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: dashboard() },
        { title: 'Ministries', href: ministriesIndex() },
        { title: 'Ministry details', href: ministriesIndex() },
    ],
};
