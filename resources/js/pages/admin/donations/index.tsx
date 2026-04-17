import { Head, Link } from '@inertiajs/react';
import {
    ArrowRight,
    CalendarDays,
    HeartHandshake,
    Plus,
    ReceiptText,
} from 'lucide-react';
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
    create as donationsCreate,
    index as donationsIndex,
    show as donationsShow,
} from '@/routes/donations';
import type { DonationsIndexPageProps } from '@/types';

export default function DonationsIndex({
    donations,
    counts,
    fundTotals,
    dateSummaries,
}: DonationsIndexPageProps) {
    const can = useAdminCapabilities();

    return (
        <>
            <Head title="Donations" />

            <div className="flex flex-1 flex-col gap-6 overflow-x-auto p-4 md:p-6">
                <section className="overflow-hidden rounded-lg border bg-gradient-to-br from-emerald-50 via-background to-sky-50 shadow-sm dark:from-emerald-950/20 dark:via-background dark:to-sky-950/20">
                    <div className="grid gap-6 px-6 py-8 md:px-8">
                        <div className="space-y-4">
                            <div className="space-y-3">
                                <h1 className="text-3xl font-semibold tracking-tight">
                                    Donations
                                </h1>
                                <p className="max-w-3xl text-sm leading-6 text-muted-foreground md:text-base">
                                    Record giving by fund, date, payment method,
                                    and donor context so finance staff can
                                    review totals without leaving the dashboard.
                                </p>
                            </div>

                            <div className="flex flex-wrap gap-3">
                                {can.manageDonations ? (
                                    <Button asChild>
                                        <Link href={donationsCreate()} prefetch>
                                            <Plus />
                                            Record donation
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
                        title="Total giving"
                        value={counts.totalAmountDisplay}
                        status={counts.donations > 0 ? 'within' : 'observe'}
                        range={counts.donations > 0 ? 'Giving recorded' : 'No giving yet'}
                        icon={HeartHandshake}
                    />
                    <AdminStatsCard
                        title="Donations"
                        value={counts.donations}
                        status={counts.donations > 0 ? 'within' : 'unknown'}
                        range={counts.donations > 0 ? 'Records active' : 'Add records'}
                        icon={ReceiptText}
                    />
                    <AdminStatsCard
                        title="Average gift"
                        value={counts.averageGiftDisplay}
                        status={counts.donations > 0 ? 'within' : 'observe'}
                        range={counts.donations > 0 ? 'Average available' : 'Awaiting gifts'}
                        icon={CalendarDays}
                    />
                </AdminStatsGrid>

                <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
                    <Card className="py-0">
                        <CardHeader>
                            <CardTitle>Recent giving records</CardTitle>
                            <CardDescription>
                                Latest donations sorted by giving date.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="grid gap-4">
                            {donations.length > 0 ? (
                                donations.map((donation) => (
                                    <div
                                        key={donation.id}
                                        className="rounded-lg border bg-muted/25 p-4"
                                    >
                                        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                                            <div className="space-y-3">
                                                <div className="flex items-center gap-3">
                                                    <div className="flex size-10 items-center justify-center rounded-lg bg-background shadow-sm">
                                                        <ReceiptText className="size-5 text-muted-foreground" />
                                                    </div>
                                                    <div>
                                                        <h2 className="font-semibold">
                                                            {
                                                                donation.amountDisplay
                                                            }
                                                        </h2>
                                                        <p className="text-sm text-muted-foreground">
                                                            {donation.givenAt
                                                                ? `${donation.donorName} | ${donation.givenAt}`
                                                                : donation.donorName}
                                                        </p>
                                                    </div>
                                                </div>

                                                <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm text-muted-foreground">
                                                    <span>
                                                        {donation.fundName}
                                                    </span>
                                                    <span>
                                                        {
                                                            donation.paymentMethodLabel
                                                        }
                                                    </span>
                                                    {donation.paymentReference ? (
                                                        <span>
                                                            {
                                                                donation.paymentReference
                                                            }
                                                        </span>
                                                    ) : null}
                                                </div>
                                            </div>

                                            <Button asChild variant="outline">
                                                <Link
                                                    href={donationsShow({
                                                        donation: donation.id,
                                                    })}
                                                    prefetch
                                                >
                                                    Review
                                                    <ArrowRight />
                                                </Link>
                                            </Button>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <AdminEmptyState
                                    icon={ReceiptText}
                                    title="No donation records yet"
                                    description={
                                        can.manageDonations
                                            ? 'Record the first donation to start finance review, fund totals, and dashboard giving summaries.'
                                            : 'Donation records will appear here once finance-authorized staff record giving.'
                                    }
                                    action={
                                        can.manageDonations ? (
                                            <Button asChild>
                                                <Link
                                                    href={donationsCreate()}
                                                    prefetch
                                                >
                                                    <Plus />
                                                    Record donation
                                                </Link>
                                            </Button>
                                        ) : null
                                    }
                                />
                            )}
                        </CardContent>
                    </Card>

                    <div className="grid gap-5">
                        <Card className="py-0">
                            <CardHeader>
                                <CardTitle>Fund totals</CardTitle>
                                <CardDescription>
                                    Giving grouped by allocation fund.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                {fundTotals.length > 0 ? (
                                    fundTotals.map((fund) => (
                                        <div
                                            key={fund.id}
                                            className="rounded-lg border bg-muted/40 p-4 text-sm"
                                        >
                                            <div className="flex items-center justify-between gap-3">
                                                <div className="font-medium">
                                                    {fund.name}
                                                </div>
                                                <div className="font-semibold">
                                                    {fund.totalAmountDisplay}
                                                </div>
                                            </div>
                                            <p className="mt-1 text-muted-foreground">
                                                {fund.donationCount} donations
                                            </p>
                                        </div>
                                    ))
                                ) : (
                                    <div className="rounded-lg border border-dashed bg-muted/20 p-4 text-sm text-muted-foreground">
                                        No funds are available.
                                    </div>
                                )}
                            </CardContent>
                        </Card>

                        <Card className="py-0">
                            <CardHeader>
                                <CardTitle>Date summaries</CardTitle>
                                <CardDescription>
                                    Recent daily giving totals.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                {dateSummaries.length > 0 ? (
                                    dateSummaries.map((summary) => (
                                        <div
                                            key={summary.label}
                                            className="rounded-lg border bg-muted/40 p-4 text-sm"
                                        >
                                            <div className="flex items-center justify-between gap-3">
                                                <div className="flex items-center gap-2 font-medium">
                                                    <CalendarDays className="size-4 text-muted-foreground" />
                                                    {summary.label}
                                                </div>
                                                <div className="font-semibold">
                                                    {summary.totalAmountDisplay}
                                                </div>
                                            </div>
                                            <p className="mt-1 text-muted-foreground">
                                                {summary.donationCount}{' '}
                                                donations
                                            </p>
                                        </div>
                                    ))
                                ) : (
                                    <div className="rounded-lg border border-dashed bg-muted/20 p-4 text-sm text-muted-foreground">
                                        No giving dates to summarize yet.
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

DonationsIndex.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: dashboard() },
        { title: 'Donations', href: donationsIndex() },
    ],
};
