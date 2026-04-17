import { Head, Link } from '@inertiajs/react';
import {
    ArrowRight,
    Mail,
    MapPin,
    Phone,
    UserRoundPen,
    Users,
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
import {
    edit as householdsEdit,
    index as householdsIndex,
} from '@/routes/households';
import { create as membersCreate, show as membersShow } from '@/routes/members';
import type { HouseholdShowPageProps } from '@/types';

export default function HouseholdShow({
    household,
    status,
}: HouseholdShowPageProps) {
    const can = useAdminCapabilities();
    const location = [
        household.addressLineOne,
        household.addressLineTwo,
        household.city,
        household.province,
        household.postalCode,
    ]
        .filter(Boolean)
        .join(', ');

    return (
        <>
            <Head title={household.name} />

            <div className="flex flex-1 flex-col gap-6 overflow-x-auto p-4 md:p-6">
                <section className="overflow-hidden rounded-lg border bg-gradient-to-br from-emerald-50 via-background to-amber-50 shadow-sm dark:from-emerald-950/20 dark:via-background dark:to-amber-950/20">
                    <div className="grid gap-6 px-6 py-8 md:px-8 xl:grid-cols-[minmax(0,1fr)_320px]">
                        <div className="space-y-4">
                            <div className="space-y-3">
                                <h1 className="text-3xl font-semibold tracking-tight">
                                    {household.name}
                                </h1>
                                <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm text-muted-foreground">
                                    <span>{household.memberCount} members</span>
                                    {household.contactEmail ? (
                                        <span>Contact email on file</span>
                                    ) : null}
                                </div>
                                <p className="max-w-3xl text-sm leading-6 text-muted-foreground md:text-base">
                                    Shared household contact and location
                                    details power grouped people-directory
                                    views.
                                </p>
                            </div>

                            <div className="flex flex-wrap gap-3">
                                {can.manageHouseholds ? (
                                    <Button asChild>
                                        <Link
                                            href={householdsEdit({
                                                household: household.id,
                                            })}
                                            prefetch
                                        >
                                            <UserRoundPen />
                                            Edit household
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
                                    <Link href={householdsIndex()} prefetch>
                                        Return to households
                                    </Link>
                                </Button>
                            </div>
                        </div>

                        <Card className="border-white/70 bg-white/85 py-0 shadow-sm dark:border-white/10 dark:bg-black/20">
                            <CardHeader>
                                <CardTitle>Household summary</CardTitle>
                                <CardDescription>
                                    This record is now available to member edit
                                    forms throughout the people domain.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-3 text-sm text-foreground/80">
                                <div className="rounded-lg border bg-muted/40 p-4">
                                    <div className="mb-1 font-medium text-foreground">
                                        Created
                                    </div>
                                    {household.createdAt ?? 'Unknown'}
                                </div>
                                <div className="rounded-lg border bg-muted/40 p-4">
                                    <div className="mb-1 font-medium text-foreground">
                                        Updated
                                    </div>
                                    {household.updatedAt ?? 'Unknown'}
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
                    <Card className="py-0">
                        <CardHeader>
                            <CardTitle>Associated members</CardTitle>
                            <CardDescription>
                                Members linked from the member edit workflow are
                                summarized here for operational review.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="grid gap-4">
                            {household.members.length > 0 ? (
                                household.members.map((member) => (
                                    <div
                                        key={member.id}
                                        className="rounded-lg border bg-muted/25 p-4"
                                    >
                                        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                                            <div className="space-y-3">
                                                <div className="flex items-center gap-3">
                                                    <div className="flex size-10 items-center justify-center rounded-lg bg-background shadow-sm">
                                                        <Users className="size-5 text-muted-foreground" />
                                                    </div>
                                                    <div>
                                                        <h2 className="font-semibold">
                                                            {member.fullName}
                                                        </h2>
                                                        <p className="text-sm text-muted-foreground">
                                                            {
                                                                member.membershipStatusLabel
                                                            }
                                                        </p>
                                                    </div>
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

                                            <Button asChild variant="outline">
                                                <Link
                                                    href={membersShow({
                                                        member: member.id,
                                                    })}
                                                    prefetch
                                                >
                                                    Open member
                                                    <ArrowRight />
                                                </Link>
                                            </Button>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="rounded-lg border border-dashed bg-muted/20 p-8 text-sm leading-6 text-muted-foreground">
                                    No members are assigned to this household
                                    yet.
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    <Card className="py-0">
                        <CardHeader>
                            <CardTitle>Contact details</CardTitle>
                            <CardDescription>
                                Shared location and contact information for the
                                household.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4 text-sm text-foreground/80">
                            <div className="rounded-lg border bg-muted/40 p-4">
                                <div className="mb-2 flex items-center gap-2 font-medium">
                                    <Mail className="size-4" />
                                    Email
                                </div>
                                {household.contactEmail ?? 'Unavailable'}
                            </div>

                            <div className="rounded-lg border bg-muted/40 p-4">
                                <div className="mb-2 flex items-center gap-2 font-medium">
                                    <Phone className="size-4" />
                                    Phone
                                </div>
                                {household.contactPhone ?? 'Unavailable'}
                            </div>

                            <div className="rounded-lg border bg-muted/40 p-4">
                                <div className="mb-2 flex items-center gap-2 font-medium">
                                    <MapPin className="size-4" />
                                    Address
                                </div>
                                {location || 'Unavailable'}
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </>
    );
}

HouseholdShow.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: dashboard() },
        { title: 'Households', href: householdsIndex() },
        { title: 'Household details', href: householdsIndex() },
    ],
};
