import { Head, Link } from '@inertiajs/react';
import { Home, Mail, Plus, Users } from 'lucide-react';
import { AdminStatsCard, AdminStatsGrid } from '@/components/admin/stats-card';
import HouseholdDataTable from '@/components/shadcn-studio/data-table/data-table-02';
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
    index as householdsIndex,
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
                        range={
                            counts.households > 0
                                ? 'Records active'
                                : 'Add households'
                        }
                        icon={Home}
                    />
                    <AdminStatsCard
                        title="Linked members"
                        value={counts.members}
                        status={counts.members > 0 ? 'within' : 'observe'}
                        range={
                            counts.members > 0
                                ? 'People linked'
                                : 'No links yet'
                        }
                        icon={Users}
                    />
                    <AdminStatsCard
                        title="With email contact"
                        value={counts.withContactEmail}
                        status={
                            counts.withContactEmail > 0 ? 'within' : 'observe'
                        }
                        range={`${counts.withContactEmail}/${counts.households} with email`}
                        icon={Mail}
                    />
                </AdminStatsGrid>

                <Card>
                    <CardHeader>
                        <CardTitle>Household list</CardTitle>
                        <CardDescription>
                            Review shared contact details and open the related
                            detail screen.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <HouseholdDataTable
                            households={households}
                            canManageHouseholds={can.manageHouseholds}
                        />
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
