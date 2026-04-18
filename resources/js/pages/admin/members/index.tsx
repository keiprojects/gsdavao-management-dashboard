import { Head, Link } from '@inertiajs/react';
import { Home, Plus, UserCheck, UserRound, Users } from 'lucide-react';
import { AdminEmptyState } from '@/components/admin/empty-state';
import { AdminStatsCard, AdminStatsGrid } from '@/components/admin/stats-card';
import DataTableDemo from '@/components/shadcn-studio/data-table/data-table-01';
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
import { index as householdsIndex } from '@/routes/households';
import {
    create as membersCreate,
    index as membersIndex,
} from '@/routes/members';
import type { MembersIndexPageProps } from '@/types';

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
                        range={
                            counts.members > 0
                                ? 'Directory active'
                                : 'Add records'
                        }
                        icon={Users}
                    />
                    <AdminStatsCard
                        title="Households"
                        value={counts.households}
                        status={counts.households > 0 ? 'within' : 'unknown'}
                        range={
                            counts.households > 0
                                ? 'Grouping active'
                                : 'Add households'
                        }
                        icon={Home}
                    />
                    <AdminStatsCard
                        title="Assigned to households"
                        value={counts.assignedToHouseholds}
                        status={
                            counts.assignedToHouseholds > 0
                                ? 'within'
                                : 'observe'
                        }
                        range={`${counts.assignedToHouseholds}/${counts.members} assigned`}
                        icon={UserCheck}
                    />
                </AdminStatsGrid>

                <Card>
                    <CardHeader>
                        <CardTitle>Directory roster</CardTitle>
                        <CardDescription>
                            Review individual records, current status, and
                            linked households.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        {members.length > 0 ? (
                            <DataTableDemo
                                members={members}
                                canManageMembers={can.manageMembers}
                            />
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
