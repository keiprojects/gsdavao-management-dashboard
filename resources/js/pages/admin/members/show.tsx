import { Head, Link } from '@inertiajs/react';
import {
    ArrowRight,
    CalendarDays,
    Home,
    Mail,
    Network,
    Phone,
    UserRoundPen,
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
import { show as eventsShow } from '@/routes/events';
import { show as householdsShow } from '@/routes/households';
import { edit as membersEdit, index as membersIndex } from '@/routes/members';
import { show as ministriesShow } from '@/routes/ministries';
import type { MemberShowPageProps } from '@/types';

export default function MemberShow({
    member,
    ministries,
    assignments,
    status,
}: MemberShowPageProps) {
    const can = useAdminCapabilities();

    return (
        <>
            <Head title={member.fullName} />

            <div className="flex flex-1 flex-col gap-6 overflow-x-auto p-4 md:p-6">
                <section className="overflow-hidden rounded-lg border bg-gradient-to-br from-amber-50 via-background to-sky-50 shadow-sm dark:from-amber-950/20 dark:via-background dark:to-sky-950/20">
                    <div className="grid gap-6 px-6 py-8 md:px-8 xl:grid-cols-[minmax(0,1fr)_320px]">
                        <div className="space-y-4">
                            <div className="space-y-3">
                                <h1 className="text-3xl font-semibold tracking-tight">
                                    {member.fullName}
                                </h1>
                                <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm text-muted-foreground">
                                    <span>{member.membershipStatusLabel}</span>
                                    {member.preferredName ? (
                                        <span>
                                            Preferred: {member.preferredName}
                                        </span>
                                    ) : null}
                                </div>
                                <p className="max-w-3xl text-sm leading-6 text-muted-foreground md:text-base">
                                    {member.membershipStatusDescription}
                                </p>
                            </div>

                            <div className="flex flex-wrap gap-3">
                                {can.manageMembers ? (
                                    <Button asChild>
                                        <Link
                                            href={membersEdit({
                                                member: member.id,
                                            })}
                                            prefetch
                                        >
                                            <UserRoundPen />
                                            Edit member
                                        </Link>
                                    </Button>
                                ) : null}
                                {member.household ? (
                                    <Button asChild variant="outline">
                                        <Link
                                            href={householdsShow({
                                                household: member.household.id,
                                            })}
                                            prefetch
                                        >
                                            <Home />
                                            View household
                                        </Link>
                                    </Button>
                                ) : null}
                                <Button asChild variant="outline">
                                    <Link href={membersIndex()} prefetch>
                                        Return to members
                                    </Link>
                                </Button>
                            </div>
                        </div>

                        <Card className="border-white/70 bg-white/85 shadow-sm dark:border-white/10 dark:bg-black/20">
                            <CardHeader>
                                <CardTitle>Profile summary</CardTitle>
                                <CardDescription>
                                    Current household and profile activity.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-3 text-sm text-foreground/80">
                                <div className="rounded-lg border bg-muted/40 p-4">
                                    <div className="mb-1 font-medium text-foreground">
                                        Household
                                    </div>
                                    {member.household ? (
                                        member.household.name
                                    ) : (
                                        <span className="text-muted-foreground">
                                            Unassigned
                                        </span>
                                    )}
                                </div>
                                <div className="rounded-lg border bg-muted/40 p-4">
                                    <div className="mb-1 font-medium text-foreground">
                                        Last updated
                                    </div>
                                    {member.updatedAt ?? 'Unknown'}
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

                <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
                    <Card>
                        <CardHeader>
                            <CardTitle>Contact and profile details</CardTitle>
                            <CardDescription>
                                Identity, contact, and status data used across
                                the people domain.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="grid gap-4 md:grid-cols-2">
                            <div className="rounded-lg border bg-muted/25 p-4">
                                <div className="mb-2 text-sm font-medium">
                                    Name record
                                </div>
                                <p>{member.fullName}</p>
                                <p className="mt-2 text-sm text-muted-foreground">
                                    First: {member.firstName}
                                    {member.middleName
                                        ? ` | Middle: ${member.middleName}`
                                        : ''}
                                    {' | '}Last: {member.lastName}
                                </p>
                            </div>

                            <div className="rounded-lg border bg-muted/25 p-4">
                                <div className="mb-2 text-sm font-medium">
                                    Status
                                </div>
                                <p>{member.membershipStatusLabel}</p>
                                <div className="mt-2 space-y-1 text-sm text-muted-foreground">
                                    <p>
                                        {member.birthDate
                                            ? `Birth date: ${member.birthDate}`
                                            : 'Birth date unavailable'}
                                    </p>
                                    <p>
                                        {member.maritalStatus
                                            ? `Marital status: ${member.maritalStatus}`
                                            : 'Marital status unavailable'}
                                    </p>
                                    <p>
                                        {member.anniversaryDate
                                            ? `Anniversary: ${member.anniversaryDate}`
                                            : 'Anniversary unavailable'}
                                    </p>
                                </div>
                            </div>

                            <div className="rounded-lg border bg-muted/25 p-4">
                                <div className="mb-2 flex items-center gap-2 text-sm font-medium">
                                    <Mail className="size-4" />
                                    Email
                                </div>
                                <p>{member.email ?? 'Unavailable'}</p>
                            </div>

                            <div className="rounded-lg border bg-muted/25 p-4">
                                <div className="mb-2 flex items-center gap-2 text-sm font-medium">
                                    <Phone className="size-4" />
                                    Phone
                                </div>
                                <p>{member.phone ?? 'Unavailable'}</p>
                            </div>

                            <div className="rounded-lg border bg-muted/25 p-4 md:col-span-2">
                                <div className="mb-2 text-sm font-medium">
                                    Address
                                </div>
                                <p>{member.address ?? 'Unavailable'}</p>
                                <p className="mt-2 text-sm text-muted-foreground">
                                    {[
                                        member.cityMunicipality,
                                        member.province,
                                        member.zipcode,
                                    ]
                                        .filter(Boolean)
                                        .join(', ') || 'Location unavailable'}
                                </p>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Serving context</CardTitle>
                            <CardDescription>
                                Household, ministry, and event assignment
                                relationships.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4 text-sm text-foreground/80">
                            {member.household ? (
                                <div className="rounded-lg border bg-muted/40 p-4">
                                    <div className="mb-2 flex items-center gap-2 font-medium">
                                        <Home className="size-4" />
                                        {member.household.name}
                                    </div>
                                    <p className="text-muted-foreground">
                                        {member.household.location ||
                                            'Location details not recorded'}
                                    </p>
                                    <Button
                                        asChild
                                        variant="outline"
                                        className="mt-4 w-full"
                                    >
                                        <Link
                                            href={householdsShow({
                                                household: member.household.id,
                                            })}
                                            prefetch
                                        >
                                            Open household
                                            <ArrowRight />
                                        </Link>
                                    </Button>
                                </div>
                            ) : (
                                <div className="rounded-lg border bg-muted/40 p-4">
                                    This member is not assigned to a household
                                    yet.
                                </div>
                            )}

                            <div className="rounded-lg border bg-muted/40 p-4">
                                <div className="mb-2 flex items-center gap-2 font-medium">
                                    <Network className="size-4" />
                                    Ministries
                                </div>
                                {ministries.length > 0 ? (
                                    <div className="grid gap-2">
                                        {ministries.map((ministry) => (
                                            <Link
                                                key={ministry.id}
                                                href={ministriesShow({
                                                    ministry: ministry.id,
                                                })}
                                                prefetch
                                                className="rounded-md border bg-background px-3 py-2 transition-colors hover:bg-muted/40"
                                            >
                                                <span className="font-medium">
                                                    {ministry.name}
                                                </span>
                                                <span className="ml-2 text-muted-foreground">
                                                    {ministry.roleLabel}
                                                </span>
                                            </Link>
                                        ))}
                                    </div>
                                ) : (
                                    <p className="text-muted-foreground">
                                        This member is not assigned to a
                                        ministry yet.
                                    </p>
                                )}
                            </div>

                            <div className="rounded-lg border bg-muted/40 p-4">
                                <div className="mb-2 flex items-center gap-2 font-medium">
                                    <CalendarDays className="size-4" />
                                    Volunteer assignments
                                </div>
                                {assignments.length > 0 ? (
                                    <div className="grid gap-2">
                                        {assignments.map((assignment) => (
                                            <Link
                                                key={assignment.id}
                                                href={eventsShow({
                                                    event: assignment.eventId,
                                                })}
                                                prefetch
                                                className="rounded-md border bg-background px-3 py-2 transition-colors hover:bg-muted/40"
                                            >
                                                <div className="font-medium">
                                                    {assignment.servingRole}
                                                </div>
                                                <div className="text-muted-foreground">
                                                    {assignment.eventName} |{' '}
                                                    {assignment.statusLabel}
                                                </div>
                                            </Link>
                                        ))}
                                    </div>
                                ) : (
                                    <p className="text-muted-foreground">
                                        No event assignments are scheduled.
                                    </p>
                                )}
                            </div>

                            <div className="rounded-lg border bg-muted/40 p-4">
                                <div className="mb-2 flex items-center gap-2 font-medium">
                                    <CalendarDays className="size-4" />
                                    Record dates
                                </div>
                                <p>Created: {member.createdAt ?? 'Unknown'}</p>
                                <p>Updated: {member.updatedAt ?? 'Unknown'}</p>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </>
    );
}

MemberShow.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: dashboard() },
        { title: 'Members', href: membersIndex() },
        { title: 'Member profile', href: membersIndex() },
    ],
};
