import { Head, Link } from '@inertiajs/react';
import { ArrowRight, Home, Mail, Plus, Users } from 'lucide-react';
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
    create as householdsCreate,
    edit as householdsEdit,
    index as householdsIndex,
    show as householdsShow,
} from '@/routes/households';
import { create as membersCreate } from '@/routes/members';
import type { HouseholdsIndexPageProps } from '@/types';

export default function HouseholdsIndex({
    households,
    counts,
}: HouseholdsIndexPageProps) {
    const can = useAdminCapabilities();

    return (
        <>
            <Head title="Households" />

            <div className="flex flex-1 flex-col gap-6 overflow-x-auto p-4 md:p-6">
                <section className="overflow-hidden rounded-lg border bg-gradient-to-br from-emerald-50 via-background to-sky-50 shadow-sm dark:from-emerald-950/20 dark:via-background dark:to-sky-950/20">
                    <div className="grid gap-6 px-6 py-8 md:px-8">
                        <div className="space-y-4">
                            <div className="space-y-3">
                                <h1 className="text-3xl font-semibold tracking-tight">
                                    Households
                                </h1>
                                <p className="max-w-3xl text-sm leading-6 text-muted-foreground md:text-base">
                                    Household records now hold shared contact
                                    details and surface their associated member
                                    roster from the people directory.
                                </p>
                            </div>

                            <div className="flex flex-wrap gap-3">
                                {can.manageHouseholds ? (
                                    <Button asChild>
                                        <Link
                                            href={householdsCreate()}
                                            prefetch
                                        >
                                            <Plus />
                                            Add household
                                        </Link>
                                    </Button>
                                ) : null}
                                {can.manageMembers ? (
                                    <Button asChild variant="outline">
                                        <Link href={membersCreate()} prefetch>
                                            Add member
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
                        title="Households"
                        value={counts.households}
                        status={counts.households > 0 ? 'within' : 'unknown'}
                        range={counts.households > 0 ? 'Records active' : 'Add households'}
                        icon={Home}
                    />
                    <AdminStatsCard
                        title="Linked members"
                        value={counts.members}
                        status={counts.members > 0 ? 'within' : 'observe'}
                        range={counts.members > 0 ? 'People linked' : 'No links yet'}
                        icon={Users}
                    />
                    <AdminStatsCard
                        title="With email contact"
                        value={counts.withContactEmail}
                        status={counts.withContactEmail > 0 ? 'within' : 'observe'}
                        range={`${counts.withContactEmail}/${counts.households} with email`}
                        icon={Mail}
                    />
                </AdminStatsGrid>

                <Card className="py-0">
                    <CardHeader>
                        <CardTitle>Household list</CardTitle>
                        <CardDescription>
                            Review shared contact details and open the related
                            detail screen.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="grid gap-4">
                        {households.length > 0 ? (
                            households.map((household) => (
                                <div
                                    key={household.id}
                                    className="rounded-lg border bg-muted/25 p-4"
                                >
                                    <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                                        <div className="space-y-3">
                                            <div className="flex items-center gap-3">
                                                <div className="flex size-10 items-center justify-center rounded-lg bg-background shadow-sm">
                                                    <Home className="size-5 text-muted-foreground" />
                                                </div>
                                                <div>
                                                    <h2 className="font-semibold">
                                                        {household.name}
                                                    </h2>
                                                    {household.city ||
                                                    household.province ? (
                                                        <p className="text-sm text-muted-foreground">
                                                            {[
                                                                household.city,
                                                                household.province,
                                                            ]
                                                                .filter(Boolean)
                                                                .join(', ')}
                                                        </p>
                                                    ) : null}
                                                </div>
                                            </div>

                                            <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm text-muted-foreground">
                                                <span>
                                                    {household.memberCount}{' '}
                                                    members
                                                </span>
                                                {household.contactEmail ? (
                                                    <span>Email on file</span>
                                                ) : null}
                                            </div>

                                            <div className="grid gap-2 text-sm text-muted-foreground md:grid-cols-2">
                                                {household.contactEmail ? (
                                                    <p>
                                                        {household.contactEmail}
                                                    </p>
                                                ) : null}
                                                {household.contactPhone ? (
                                                    <p>
                                                        {household.contactPhone}
                                                    </p>
                                                ) : null}
                                            </div>
                                        </div>

                                        <div className="flex flex-wrap gap-3">
                                            <Button asChild variant="outline">
                                                <Link
                                                    href={householdsShow({
                                                        household: household.id,
                                                    })}
                                                    prefetch
                                                >
                                                    View household
                                                    <ArrowRight />
                                                </Link>
                                            </Button>
                                            {can.manageHouseholds ? (
                                                <Button
                                                    asChild
                                                    variant="outline"
                                                >
                                                    <Link
                                                        href={householdsEdit({
                                                            household:
                                                                household.id,
                                                        })}
                                                        prefetch
                                                    >
                                                        Edit
                                                    </Link>
                                                </Button>
                                            ) : null}
                                        </div>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <AdminEmptyState
                                icon={Home}
                                title="No household records yet"
                                description={
                                    can.manageHouseholds
                                        ? 'Add a household when staff need a shared contact record for related members.'
                                        : 'Household records will appear here once an authorized staff user creates the first shared record.'
                                }
                                action={
                                    can.manageHouseholds ? (
                                        <Button asChild>
                                            <Link
                                                href={householdsCreate()}
                                                prefetch
                                            >
                                                <Plus />
                                                Add household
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

HouseholdsIndex.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: dashboard() },
        { title: 'Households', href: householdsIndex() },
    ],
};
