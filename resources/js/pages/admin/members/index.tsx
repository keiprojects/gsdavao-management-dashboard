import { Head, Link } from '@inertiajs/react';
import { ArrowRight, Home, Plus, UserCheck, UserRound, Users } from 'lucide-react';
import { AdminEmptyState } from '@/components/admin/empty-state';
import { AdminStatsCard, AdminStatsGrid } from '@/components/admin/stats-card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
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
    index as householdsIndex,
    show as householdsShow,
} from '@/routes/households';
import {
    create as membersCreate,
    edit as membersEdit,
    index as membersIndex,
    show as membersShow,
} from '@/routes/members';
import type { MembersIndexPageProps } from '@/types';

const memberPhotoUrl = (path: string | null) => {
    if (!path) {
        return undefined;
    }

    if (path.startsWith('http') || path.startsWith('/')) {
        return path;
    }

    return `/storage/${path}`;
};

const memberInitials = (fullName: string) => {
    const [firstName, ...nameParts] = fullName.trim().split(/\s+/);
    const lastName = nameParts.at(-1);

    return (
        `${firstName?.charAt(0) ?? ''}${lastName?.charAt(0) ?? ''}`.toUpperCase() ||
        'M'
    );
};

export default function MembersIndex({
    members,
    counts,
}: MembersIndexPageProps) {
    const can = useAdminCapabilities();

    return (
        <>
            <Head title="Members" />

            <div className="flex flex-1 flex-col gap-6 overflow-x-auto p-4 md:p-6">
                <section className="overflow-hidden rounded-lg border bg-gradient-to-br from-sky-50 via-background to-emerald-50 shadow-sm dark:from-sky-950/20 dark:via-background dark:to-emerald-950/20">
                    <div className="grid gap-6 px-6 py-8 md:px-8">
                        <div className="space-y-4">
                            <div className="space-y-3">
                                <h1 className="text-3xl font-semibold tracking-tight">
                                    Members
                                </h1>
                                <p className="max-w-3xl text-sm leading-6 text-muted-foreground md:text-base">
                                    The member directory now supports profile
                                    records, household assignments, and detail
                                    pages for authorized staff.
                                </p>
                            </div>

                            <div className="flex flex-wrap gap-3">
                                {can.manageMembers ? (
                                    <Button asChild>
                                        <Link href={membersCreate()} prefetch>
                                            <Plus />
                                            Add member
                                        </Link>
                                    </Button>
                                ) : null}
                                <Button asChild variant="outline">
                                    <Link href={householdsIndex()} prefetch>
                                        Review households
                                    </Link>
                                </Button>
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
                        title="Member records"
                        value={counts.members}
                        status={counts.members > 0 ? 'within' : 'unknown'}
                        range={counts.members > 0 ? 'Directory active' : 'Add records'}
                        icon={Users}
                    />
                    <AdminStatsCard
                        title="Households"
                        value={counts.households}
                        status={counts.households > 0 ? 'within' : 'unknown'}
                        range={counts.households > 0 ? 'Grouping active' : 'Add households'}
                        icon={Home}
                    />
                    <AdminStatsCard
                        title="Assigned to households"
                        value={counts.assignedToHouseholds}
                        status={
                            counts.assignedToHouseholds > 0 ? 'within' : 'observe'
                        }
                        range={`${counts.assignedToHouseholds}/${counts.members} assigned`}
                        icon={UserCheck}
                    />
                </AdminStatsGrid>

                <Card className="py-0">
                    <CardHeader>
                        <CardTitle>Directory roster</CardTitle>
                        <CardDescription>
                            Review individual records, current status, and
                            linked households.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="grid gap-4">
                        {members.length > 0 ? (
                            members.map((member) => (
                                <div
                                    key={member.id}
                                    className="rounded-lg border bg-muted/25 p-4"
                                >
                                    <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                                        <div className="space-y-3">
                                            <div className="flex items-center gap-3">
                                                <Avatar className="size-10 rounded-lg shadow-sm">
                                                    <AvatarImage
                                                        src={memberPhotoUrl(
                                                            member.profilePhoto,
                                                        )}
                                                        alt={member.fullName}
                                                        className="object-cover"
                                                    />
                                                    <AvatarFallback className="rounded-lg text-sm font-semibold">
                                                        {memberInitials(
                                                            member.fullName,
                                                        )}
                                                    </AvatarFallback>
                                                </Avatar>
                                                <div>
                                                    <h2 className="font-semibold">
                                                        {member.fullName}
                                                    </h2>
                                                    {member.preferredName ? (
                                                        <p className="text-sm text-muted-foreground">
                                                            Preferred:{' '}
                                                            {
                                                                member.preferredName
                                                            }
                                                        </p>
                                                    ) : null}
                                                </div>
                                            </div>

                                            <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm text-muted-foreground">
                                                <span>
                                                    {
                                                        member.membershipStatusLabel
                                                    }
                                                </span>
                                                {member.household ? (
                                                    <span>
                                                        Household:{' '}
                                                        {member.household.name}
                                                    </span>
                                                ) : null}
                                            </div>

                                            <div className="grid gap-2 text-sm text-muted-foreground md:grid-cols-2">
                                                {member.email ? (
                                                    <p>{member.email}</p>
                                                ) : null}
                                                {member.phone ? (
                                                    <p>{member.phone}</p>
                                                ) : null}
                                            </div>
                                        </div>

                                        <div className="flex flex-wrap gap-3">
                                            <Button asChild variant="outline">
                                                <Link
                                                    href={membersShow({
                                                        member: member.id,
                                                    })}
                                                    prefetch
                                                >
                                                    View profile
                                                    <ArrowRight />
                                                </Link>
                                            </Button>
                                            {can.manageMembers ? (
                                                <Button
                                                    asChild
                                                    variant="outline"
                                                >
                                                    <Link
                                                        href={membersEdit({
                                                            member: member.id,
                                                        })}
                                                        prefetch
                                                    >
                                                        Edit
                                                    </Link>
                                                </Button>
                                            ) : null}
                                            {member.household ? (
                                                <Button asChild variant="ghost">
                                                    <Link
                                                        href={householdsShow({
                                                            household:
                                                                member.household
                                                                    .id,
                                                        })}
                                                        prefetch
                                                    >
                                                        <Home />
                                                        Household
                                                    </Link>
                                                </Button>
                                            ) : null}
                                        </div>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <AdminEmptyState
                                icon={UserRound}
                                title="No member records yet"
                                description={
                                    can.manageMembers
                                        ? 'Add the first member to start the people directory and unlock household assignments, attendance records, and giving links.'
                                        : 'Member records will appear here once an authorized staff user creates the first profile.'
                                }
                                action={
                                    can.manageMembers ? (
                                        <Button asChild>
                                            <Link
                                                href={membersCreate()}
                                                prefetch
                                            >
                                                <Plus />
                                                Add member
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

MembersIndex.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: dashboard() },
        { title: 'Members', href: membersIndex() },
    ],
};
