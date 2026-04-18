import { Head, Link } from '@inertiajs/react';
import type { ColumnDef } from '@tanstack/react-table';
import {
    ArrowRight,
    CalendarDays,
    HeartHandshake,
    Plus,
    ReceiptText,
} from 'lucide-react';
import { useMemo } from 'react';
import { AdminStatsCard, AdminStatsGrid } from '@/components/admin/stats-card';
import TotalEarningCard from '@/components/shadcn-studio/blocks/widget-total-earning';
import { AdminRecordsDataTable } from '@/components/shadcn-studio/data-table/admin-records-data-table';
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
import type { DonationListItem, DonationsIndexPageProps } from '@/types';

export default function DonationsIndex({
    donations,
    counts,
    fundTotals,
    dateSummaries,
}: DonationsIndexPageProps) {
    const can = useAdminCapabilities();
    const columns = useMemo<ColumnDef<DonationListItem>[]>(
        () => [
            {
                accessorKey: 'donorName',
                header: 'Donor',
                cell: ({ row }) => (
                    <div className="min-w-48">
                        <Link
                            href={donationsShow({ donation: row.original.id })}
                            prefetch
                            className="font-medium text-foreground underline-offset-4 hover:underline"
                        >
                            {row.original.donorName}
                        </Link>
                        <div className="text-sm text-muted-foreground">
                            {row.original.givenAt ?? 'No date'}
                        </div>
                    </div>
                ),
            },
            {
                accessorKey: 'amountDisplay',
                header: 'Amount',
                cell: ({ row }) => (
                    <div className="font-semibold">
                        {row.original.amountDisplay}
                    </div>
                ),
            },
            {
                accessorKey: 'fundName',
                header: 'Fund',
                cell: ({ row }) => (
                    <div className="text-muted-foreground">
                        {row.original.fundName}
                    </div>
                ),
            },
            {
                accessorKey: 'paymentMethodLabel',
                header: 'Method',
                cell: ({ row }) => (
                    <div className="text-muted-foreground">
                        {row.original.paymentMethodLabel}
                    </div>
                ),
            },
            {
                accessorKey: 'paymentReference',
                header: 'Reference',
                cell: ({ row }) => (
                    <div className="text-muted-foreground">
                        {row.original.paymentReference ?? 'No reference'}
                    </div>
                ),
            },
            {
                accessorKey: 'recordedByName',
                header: 'Recorded by',
                cell: ({ row }) => (
                    <div className="text-muted-foreground">
                        {row.original.recordedByName ?? 'Unknown'}
                    </div>
                ),
            },
            {
                id: 'actions',
                header: () => <div className="text-right">Actions</div>,
                cell: ({ row }) => (
                    <div className="flex justify-end">
                        <Button asChild variant="outline" size="sm">
                            <Link
                                href={donationsShow({
                                    donation: row.original.id,
                                })}
                                prefetch
                            >
                                Review
                                <ArrowRight />
                            </Link>
                        </Button>
                    </div>
                ),
            },
        ],
        [],
    );
    const largestFundTotal = Math.max(
        ...fundTotals.map((fund) => Number(fund.totalAmount)),
        1,
    );
    const fundWidgetData = fundTotals.slice(0, 3).map((fund, index) => ({
        img: [
            'https://cdn.shadcnstudio.com/ss-assets/blocks/dashboard-application/widgets/zipcar.png',
            'https://cdn.shadcnstudio.com/ss-assets/blocks/dashboard-application/widgets/bitbank.png',
            'https://cdn.shadcnstudio.com/ss-assets/blocks/dashboard-application/widgets/aviato.png',
        ][index],
        platform: fund.name,
        technologies: `${fund.donationCount} donations`,
        earnings: fund.totalAmountDisplay,
        progressPercentage: Math.max(
            4,
            Math.round((Number(fund.totalAmount) / largestFundTotal) * 100),
        ),
    }));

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
                        range={
                            counts.donations > 0
                                ? 'Giving recorded'
                                : 'No giving yet'
                        }
                        icon={HeartHandshake}
                    />
                    <AdminStatsCard
                        title="Donations"
                        value={counts.donations}
                        status={counts.donations > 0 ? 'within' : 'unknown'}
                        range={
                            counts.donations > 0
                                ? 'Records active'
                                : 'Add records'
                        }
                        icon={ReceiptText}
                    />
                    <AdminStatsCard
                        title="Average gift"
                        value={counts.averageGiftDisplay}
                        status={counts.donations > 0 ? 'within' : 'observe'}
                        range={
                            counts.donations > 0
                                ? 'Average available'
                                : 'Awaiting gifts'
                        }
                        icon={CalendarDays}
                    />
                </AdminStatsGrid>

                <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
                    <Card>
                        <CardHeader>
                            <CardTitle>Recent giving records</CardTitle>
                            <CardDescription>
                                Latest donations sorted by giving date.
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <AdminRecordsDataTable
                                data={donations}
                                columns={columns}
                                searchPlaceholder="Search donations..."
                                emptyMessage={
                                    can.manageDonations
                                        ? 'No donations found. Record a donation to start finance review.'
                                        : 'No donation records are available yet.'
                                }
                                globalFilterFn={(row, _columnId, filterValue) =>
                                    [
                                        row.original.donorName,
                                        row.original.amountDisplay,
                                        row.original.fundName,
                                        row.original.givenAt,
                                        row.original.paymentMethodLabel,
                                        row.original.paymentReference,
                                        row.original.recordedByName,
                                    ]
                                        .filter(Boolean)
                                        .join(' ')
                                        .toLowerCase()
                                        .includes(
                                            String(filterValue).toLowerCase(),
                                        )
                                }
                            />
                        </CardContent>
                    </Card>

                    <div className="grid gap-5">
                        <TotalEarningCard
                            title="Fund totals"
                            earning={Number(counts.totalAmount)}
                            trend={counts.donations > 0 ? 'up' : 'down'}
                            percentage={counts.funds}
                            comparisonText={`${counts.donations} giving records across ${counts.funds} funds`}
                            earningData={fundWidgetData}
                        />

                        <Card>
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
