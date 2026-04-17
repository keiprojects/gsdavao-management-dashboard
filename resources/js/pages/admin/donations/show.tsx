import { Head, Link } from '@inertiajs/react';
import {
    ArrowLeft,
    BadgeDollarSign,
    CalendarDays,
    CreditCard,
    UserRound,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { dashboard } from '@/routes';
import { index as donationsIndex } from '@/routes/donations';
import { show as membersShow } from '@/routes/members';
import type { DonationShowPageProps } from '@/types';

export default function DonationShow({
    donation,
    status,
}: DonationShowPageProps) {
    return (
        <>
            <Head title={`Donation ${donation.amountDisplay}`} />

            <div className="flex flex-1 flex-col gap-6 overflow-x-auto p-4 md:p-6">
                <section className="overflow-hidden rounded-lg border bg-gradient-to-br from-sky-50 via-background to-emerald-50 shadow-sm dark:from-sky-950/20 dark:via-background dark:to-emerald-950/20">
                    <div className="grid gap-6 px-6 py-8 md:px-8 xl:grid-cols-[minmax(0,1fr)_320px]">
                        <div className="space-y-4">
                            <div className="space-y-3">
                                <h1 className="text-3xl font-semibold tracking-tight">
                                    {donation.amountDisplay}
                                </h1>
                                <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm text-muted-foreground">
                                    <span>{donation.fundName}</span>
                                    <span>{donation.paymentMethodLabel}</span>
                                </div>
                                <p className="max-w-3xl text-sm leading-6 text-muted-foreground md:text-base">
                                    Giving from {donation.donorName} recorded
                                    {donation.givenAt
                                        ? ` for ${donation.givenAt}.`
                                        : '.'}
                                </p>
                            </div>

                            <Button asChild variant="outline">
                                <Link href={donationsIndex()} prefetch>
                                    <ArrowLeft />
                                    Return to donations
                                </Link>
                            </Button>
                        </div>

                        <Card className="border-white/70 bg-white/85 py-0 shadow-sm dark:border-white/10 dark:bg-black/20">
                            <CardHeader>
                                <CardTitle>Record status</CardTitle>
                                <CardDescription>
                                    Review-only donation detail for finance
                                    staff.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-3 text-sm text-foreground/80">
                                <div className="rounded-lg border bg-muted/40 p-4">
                                    Recorded by{' '}
                                    {donation.recordedByName ?? 'Unknown staff'}
                                </div>
                                <div className="rounded-lg border bg-muted/40 p-4">
                                    Updated {donation.updatedAt ?? 'Unknown'}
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
                            <CardTitle>Donation details</CardTitle>
                            <CardDescription>
                                Finance reference fields for this giving record.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="grid gap-4 md:grid-cols-2">
                            <DetailTile
                                icon={BadgeDollarSign}
                                label="Fund"
                                value={donation.fundName}
                            />
                            <DetailTile
                                icon={CalendarDays}
                                label="Given at"
                                value={donation.givenAt ?? 'Not recorded'}
                            />
                            <DetailTile
                                icon={CreditCard}
                                label="Payment"
                                value={donation.paymentMethodLabel}
                            />
                            <DetailTile
                                icon={CreditCard}
                                label="Reference"
                                value={
                                    donation.paymentReference ?? 'Unavailable'
                                }
                            />
                            <div className="rounded-lg border bg-muted/40 p-4 text-sm md:col-span-2">
                                <div className="mb-2 font-medium">Notes</div>
                                <p className="leading-6 text-muted-foreground">
                                    {donation.notes ?? 'Unavailable'}
                                </p>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="py-0">
                        <CardHeader>
                            <CardTitle>Donor context</CardTitle>
                            <CardDescription>
                                Optional member link for review.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4 text-sm text-foreground/80">
                            <div className="rounded-lg border bg-muted/40 p-4">
                                <div className="mb-2 flex items-center gap-2 font-medium">
                                    <UserRound className="size-4" />
                                    {donation.donorName}
                                </div>
                                {donation.member ? (
                                    <>
                                        <p className="text-muted-foreground">
                                            {donation.member.email ??
                                                'Email unavailable'}
                                        </p>
                                        <Button
                                            asChild
                                            variant="outline"
                                            className="mt-4"
                                        >
                                            <Link
                                                href={membersShow({
                                                    member: donation.member.id,
                                                })}
                                                prefetch
                                            >
                                                Open member
                                            </Link>
                                        </Button>
                                    </>
                                ) : (
                                    <p className="text-muted-foreground">
                                        This donation is not linked to a member
                                        record.
                                    </p>
                                )}
                            </div>

                            <div className="rounded-lg border bg-muted/40 p-4">
                                <div className="mb-2 font-medium">
                                    Record dates
                                </div>
                                <p>
                                    Created: {donation.createdAt ?? 'Unknown'}
                                </p>
                                <p>
                                    Updated: {donation.updatedAt ?? 'Unknown'}
                                </p>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </>
    );
}

function DetailTile({
    icon: Icon,
    label,
    value,
}: {
    icon: LucideIcon;
    label: string;
    value: string;
}) {
    return (
        <div className="rounded-lg border bg-muted/40 p-4 text-sm">
            <div className="mb-2 flex items-center gap-2 font-medium">
                <Icon className="size-4" />
                {label}
            </div>
            <p className="leading-6 text-muted-foreground">{value}</p>
        </div>
    );
}

DonationShow.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: dashboard() },
        { title: 'Donations', href: donationsIndex() },
        { title: 'Donation details', href: donationsIndex() },
    ],
};
