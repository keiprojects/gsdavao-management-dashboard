import { Head, Link, router } from '@inertiajs/react';
import type { ColumnDef } from '@tanstack/react-table';
import {
    ArrowRight,
    BadgeDollarSign,
    Filter,
    Landmark,
    Plus,
    ReceiptText,
    RotateCcw,
    WalletCards,
} from 'lucide-react';
import type { FormEvent } from 'react';
import { useMemo, useState } from 'react';
import {
    Bar,
    BarChart,
    CartesianGrid,
    Cell,
    Pie,
    PieChart,
    XAxis,
    YAxis,
} from 'recharts';
import { AdminStatsCard, AdminStatsGrid } from '@/components/admin/stats-card';
import { AdminRecordsDataTable } from '@/components/shadcn-studio/data-table/admin-records-data-table';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import {
    ChartContainer,
    ChartTooltip,
    ChartTooltipContent,
} from '@/components/ui/chart';
import type { ChartConfig } from '@/components/ui/chart';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAdminCapabilities } from '@/hooks/use-admin-capabilities';
import { dashboard } from '@/routes';
import {
    create as financeCreate,
    index as financeIndex,
    show as financeShow,
} from '@/routes/finance';
import { create as expenseCategoryCreate } from '@/routes/finance/expense-categories';
import { create as expenseCreate } from '@/routes/finance/expenses';
import { create as offeringBatchCreate } from '@/routes/finance/offering-batches';
import type {
    FinanceIndexPageProps,
    FinanceTransactionListItem,
} from '@/types';

const incomeMixChartConfig = {
    amount: {
        label: 'Amount',
    },
    donations: {
        label: 'Donations',
        color: 'var(--chart-2)',
    },
    offering: {
        label: 'Offering batches',
        color: 'var(--chart-4)',
    },
    ledger: {
        label: 'Other ledger income',
        color: 'var(--chart-1)',
    },
} satisfies ChartConfig;

const dateMovementChartConfig = {
    income: {
        label: 'Income',
        color: 'var(--chart-2)',
    },
    expenses: {
        label: 'Expenses',
        color: 'var(--chart-5)',
    },
} satisfies ChartConfig;

const expenseCategoryChartConfig = {
    expenses: {
        label: 'Expenses',
        color: 'var(--chart-5)',
    },
} satisfies ChartConfig;

export default function FinanceIndex({
    filters,
    transactions,
    offeringBatches,
    counts,
    fundTotals,
    expenseTotals,
    dateSummaries,
}: FinanceIndexPageProps) {
    const can = useAdminCapabilities();
    const [dateFilters, setDateFilters] = useState({
        startDate: filters.startDate ?? '',
        endDate: filters.endDate ?? '',
    });
    const columns = useMemo<ColumnDef<FinanceTransactionListItem>[]>(
        () => [
            {
                accessorKey: 'description',
                header: 'Transaction',
                cell: ({ row }) => (
                    <div className="min-w-56">
                        <Link
                            href={financeShow({
                                financeTransaction: row.original.id,
                            })}
                            prefetch
                            className="font-medium text-foreground underline-offset-4 hover:underline"
                        >
                            {row.original.description}
                        </Link>
                        <div className="text-sm text-muted-foreground">
                            {row.original.transactionDate ?? 'No date'}
                        </div>
                    </div>
                ),
            },
            {
                accessorKey: 'directionLabel',
                header: 'Direction',
                cell: ({ row }) => (
                    <span
                        className={
                            row.original.direction === 'expense'
                                ? 'rounded-full bg-rose-100 px-2 py-1 text-xs font-medium text-rose-900 dark:bg-rose-950/40 dark:text-rose-100'
                                : 'rounded-full bg-emerald-100 px-2 py-1 text-xs font-medium text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-100'
                        }
                    >
                        {row.original.directionLabel}
                    </span>
                ),
            },
            {
                accessorKey: 'signedAmountDisplay',
                header: 'Amount',
                cell: ({ row }) => (
                    <div className="font-semibold">
                        {row.original.signedAmountDisplay}
                    </div>
                ),
            },
            {
                accessorKey: 'fundName',
                header: 'Fund / category',
                cell: ({ row }) => (
                    <div className="text-muted-foreground">
                        {row.original.fundName ??
                            row.original.expenseCategoryName ??
                            'Unallocated'}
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
                id: 'actions',
                header: () => <div className="text-right">Actions</div>,
                cell: ({ row }) => (
                    <div className="flex justify-end">
                        <Button asChild variant="outline" size="sm">
                            <Link
                                href={financeShow({
                                    financeTransaction: row.original.id,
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

    function submitFilters(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        router.get(
            financeIndex().url,
            {
                start_date: dateFilters.startDate || undefined,
                end_date: dateFilters.endDate || undefined,
            },
            { preserveScroll: true },
        );
    }

    const donationTotal = fundTotals.reduce(
        (total, fund) => total + Number(fund.donationAmount),
        0,
    );
    const offeringTotal = fundTotals.reduce(
        (total, fund) => total + Number(fund.offeringAmount),
        0,
    );
    const otherLedgerIncomeTotal = fundTotals.reduce(
        (total, fund) =>
            total +
            Math.max(
                Number(fund.ledgerAmount) - Number(fund.offeringAmount),
                0,
            ),
        0,
    );
    const incomeMixData = [
        {
            key: 'donations',
            label: 'Donations',
            amount: donationTotal,
            amountDisplay: moneyFromNumber(donationTotal),
            fill: 'var(--color-donations)',
        },
        {
            key: 'offering',
            label: 'Offering batches',
            amount: offeringTotal,
            amountDisplay: moneyFromNumber(offeringTotal),
            fill: 'var(--color-offering)',
        },
        {
            key: 'ledger',
            label: 'Other ledger income',
            amount: otherLedgerIncomeTotal,
            amountDisplay: moneyFromNumber(otherLedgerIncomeTotal),
            fill: 'var(--color-ledger)',
        },
    ].filter((entry) => entry.amount > 0);
    const dateMovementData = dateSummaries.map((summary) => ({
        label: summary.label,
        income: Number(summary.incomeAmount),
        expenses: Number(summary.expenseAmount),
    }));
    const expenseCategoryData = expenseTotals
        .filter((category) => Number(category.totalAmount) > 0)
        .map((category) => ({
            label: category.name,
            expenses: Number(category.totalAmount),
        }));

    return (
        <>
            <Head title="Finance" />

            <div className="flex flex-1 flex-col gap-6 overflow-x-auto p-4 md:p-6">
                <section className="overflow-hidden rounded-lg border bg-linear-to-br from-cyan-50 via-background to-amber-50 shadow-sm dark:from-cyan-950/20 dark:via-background dark:to-amber-950/20">
                    <div className="grid gap-6 px-6 py-8 md:px-8 xl:grid-cols-[minmax(0,1fr)_360px]">
                        <div className="space-y-4">
                            <h1 className="text-3xl font-semibold tracking-tight">
                                Finance ledger
                            </h1>
                            <p className="max-w-3xl text-sm leading-6 text-muted-foreground md:text-base">
                                Review church income, Sunday offering batches,
                                expenses, and net movement in one finance view.
                            </p>

                            <div className="flex flex-wrap gap-3">
                                {can.manageFinance ? (
                                    <>
                                        <Button asChild>
                                            <Link
                                                href={financeCreate()}
                                                prefetch
                                            >
                                                <Plus />
                                                Record income
                                            </Link>
                                        </Button>
                                        <Button asChild variant="outline">
                                            <Link
                                                href={offeringBatchCreate()}
                                                prefetch
                                            >
                                                <BadgeDollarSign />
                                                Sunday offering
                                            </Link>
                                        </Button>
                                        <Button asChild variant="outline">
                                            <Link
                                                href={expenseCreate()}
                                                prefetch
                                            >
                                                <ReceiptText />
                                                Expense
                                            </Link>
                                        </Button>
                                    </>
                                ) : null}
                            </div>
                        </div>

                        <form
                            onSubmit={submitFilters}
                            className="rounded-lg border border-white/70 bg-white/75 p-4 shadow-sm dark:border-white/10 dark:bg-black/15"
                        >
                            <div className="mb-4 grid gap-1">
                                <h2 className="text-sm font-semibold">
                                    Date window
                                </h2>
                                <p className="text-sm text-muted-foreground">
                                    {filters.rangeLabel}
                                </p>
                            </div>
                            <div className="grid gap-3 sm:grid-cols-2">
                                <div className="grid gap-2">
                                    <Label htmlFor="finance-start-date">
                                        From
                                    </Label>
                                    <Input
                                        id="finance-start-date"
                                        type="date"
                                        value={dateFilters.startDate}
                                        onChange={(event) =>
                                            setDateFilters((current) => ({
                                                ...current,
                                                startDate: event.target.value,
                                            }))
                                        }
                                    />
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="finance-end-date">To</Label>
                                    <Input
                                        id="finance-end-date"
                                        type="date"
                                        value={dateFilters.endDate}
                                        onChange={(event) =>
                                            setDateFilters((current) => ({
                                                ...current,
                                                endDate: event.target.value,
                                            }))
                                        }
                                    />
                                </div>
                            </div>
                            <div className="mt-4 flex flex-wrap gap-3">
                                <Button type="submit">
                                    <Filter />
                                    Apply
                                </Button>
                                <Button asChild variant="outline">
                                    <Link href={financeIndex()} prefetch>
                                        <RotateCcw />
                                        Reset
                                    </Link>
                                </Button>
                            </div>
                        </form>
                    </div>
                </section>

                <AdminStatsGrid className="md:grid-cols-4 xl:grid-cols-4">
                    <AdminStatsCard
                        title="Income"
                        value={counts.totalIncomeDisplay}
                        status={
                            Number(counts.totalIncome) > 0
                                ? 'within'
                                : 'unknown'
                        }
                        range="Donation and ledger income"
                        icon={Landmark}
                    />
                    <AdminStatsCard
                        title="Expenses"
                        value={counts.totalExpensesDisplay}
                        status={
                            Number(counts.totalExpenses) > 0
                                ? 'observe'
                                : 'within'
                        }
                        range={`${counts.expenseTransactions} expenses`}
                        icon={ReceiptText}
                    />
                    <AdminStatsCard
                        title="Net movement"
                        value={counts.netMovementDisplay}
                        status={
                            Number(counts.netMovement) >= 0
                                ? 'within'
                                : 'observe'
                        }
                        range={filters.rangeLabel}
                        icon={WalletCards}
                    />
                    <AdminStatsCard
                        title="Offering batches"
                        value={counts.offeringBatches}
                        status={
                            counts.offeringBatches > 0 ? 'within' : 'unknown'
                        }
                        range={counts.totalGivingDisplay}
                        icon={BadgeDollarSign}
                    />
                </AdminStatsGrid>

                <div className="grid gap-5 xl:grid-cols-[360px_minmax(0,1fr)]">
                    <Card>
                        <CardHeader>
                            <CardTitle>Income mix</CardTitle>
                            <CardDescription>
                                Giving and ledger income composition for{' '}
                                {filters.rangeLabel}.
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            {incomeMixData.length > 0 ? (
                                <div className="grid gap-4">
                                    <ChartContainer
                                        config={incomeMixChartConfig}
                                        className="mx-auto h-[260px] w-full max-w-[320px]"
                                    >
                                        <PieChart accessibilityLayer>
                                            <ChartTooltip
                                                content={
                                                    <ChartTooltipContent
                                                        hideLabel
                                                        nameKey="key"
                                                        formatter={(
                                                            value,
                                                            _name,
                                                            item,
                                                        ) => (
                                                            <div className="flex min-w-[10rem] items-center justify-between gap-3">
                                                                <span className="text-muted-foreground">
                                                                    {
                                                                        item
                                                                            .payload
                                                                            .label
                                                                    }
                                                                </span>
                                                                <span className="font-mono font-medium text-foreground tabular-nums">
                                                                    {moneyFromNumber(
                                                                        Number(
                                                                            value,
                                                                        ),
                                                                    )}
                                                                </span>
                                                            </div>
                                                        )}
                                                    />
                                                }
                                            />
                                            <Pie
                                                data={incomeMixData}
                                                dataKey="amount"
                                                nameKey="key"
                                                innerRadius={58}
                                                outerRadius={94}
                                                paddingAngle={3}
                                                strokeWidth={4}
                                            >
                                                {incomeMixData.map((entry) => (
                                                    <Cell
                                                        key={entry.key}
                                                        fill={entry.fill}
                                                    />
                                                ))}
                                            </Pie>
                                        </PieChart>
                                    </ChartContainer>
                                    <div className="grid gap-2">
                                        {incomeMixData.map((entry) => (
                                            <div
                                                key={entry.key}
                                                className="flex items-center justify-between gap-3 rounded-lg border bg-muted/25 px-3 py-2 text-sm"
                                            >
                                                <div className="flex min-w-0 items-center gap-2">
                                                    <span
                                                        className="size-2.5 shrink-0 rounded-sm"
                                                        style={{
                                                            backgroundColor:
                                                                entry.fill,
                                                        }}
                                                    />
                                                    <span className="truncate">
                                                        {entry.label}
                                                    </span>
                                                </div>
                                                <span className="font-medium">
                                                    {entry.amountDisplay}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ) : (
                                <EmptyPanel>
                                    Income mix appears after donations, offering
                                    batches, or ledger income exist in this
                                    window.
                                </EmptyPanel>
                            )}
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Income vs expenses</CardTitle>
                            <CardDescription>
                                Daily bars show money in and money out across{' '}
                                {filters.rangeLabel}.
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            {dateMovementData.length > 0 ? (
                                <ChartContainer
                                    config={dateMovementChartConfig}
                                    className="h-[280px] w-full"
                                >
                                    <BarChart
                                        accessibilityLayer
                                        data={dateMovementData}
                                        margin={{
                                            left: 4,
                                            right: 12,
                                            top: 8,
                                        }}
                                    >
                                        <CartesianGrid vertical={false} />
                                        <XAxis
                                            dataKey="label"
                                            tickLine={false}
                                            tickMargin={10}
                                            axisLine={false}
                                            tickFormatter={formatShortDate}
                                        />
                                        <YAxis
                                            tickLine={false}
                                            axisLine={false}
                                            tickMargin={8}
                                            width={54}
                                            tickFormatter={formatCompactMoney}
                                        />
                                        <ChartTooltip
                                            content={
                                                <ChartTooltipContent
                                                    formatter={(
                                                        value,
                                                        name,
                                                    ) => (
                                                        <div className="flex min-w-[10rem] items-center justify-between gap-3">
                                                            <span className="text-muted-foreground">
                                                                {name ===
                                                                'income'
                                                                    ? 'Income'
                                                                    : 'Expenses'}
                                                            </span>
                                                            <span className="font-mono font-medium text-foreground tabular-nums">
                                                                {moneyFromNumber(
                                                                    Number(
                                                                        value,
                                                                    ),
                                                                )}
                                                            </span>
                                                        </div>
                                                    )}
                                                />
                                            }
                                        />
                                        <Bar
                                            dataKey="income"
                                            fill="var(--color-income)"
                                            radius={[4, 4, 0, 0]}
                                        />
                                        <Bar
                                            dataKey="expenses"
                                            fill="var(--color-expenses)"
                                            radius={[4, 4, 0, 0]}
                                        />
                                    </BarChart>
                                </ChartContainer>
                            ) : (
                                <EmptyPanel>
                                    Daily bars appear after finance activity is
                                    recorded.
                                </EmptyPanel>
                            )}
                        </CardContent>
                    </Card>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle>Expense category bars</CardTitle>
                        <CardDescription>
                            Category-level spending for quick comparison.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        {expenseCategoryData.length > 0 ? (
                            <ChartContainer
                                config={expenseCategoryChartConfig}
                                className="h-[300px] w-full"
                            >
                                <BarChart
                                    accessibilityLayer
                                    data={expenseCategoryData}
                                    layout="vertical"
                                    margin={{
                                        left: 8,
                                        right: 18,
                                        top: 8,
                                        bottom: 8,
                                    }}
                                >
                                    <CartesianGrid horizontal={false} />
                                    <XAxis
                                        type="number"
                                        tickLine={false}
                                        axisLine={false}
                                        tickMargin={8}
                                        tickFormatter={formatCompactMoney}
                                    />
                                    <YAxis
                                        dataKey="label"
                                        type="category"
                                        tickLine={false}
                                        axisLine={false}
                                        tickMargin={8}
                                        width={140}
                                    />
                                    <ChartTooltip
                                        content={
                                            <ChartTooltipContent
                                                hideLabel
                                                formatter={(
                                                    value,
                                                    _name,
                                                    item,
                                                ) => (
                                                    <div className="flex min-w-[12rem] items-center justify-between gap-3">
                                                        <span className="text-muted-foreground">
                                                            {item.payload.label}
                                                        </span>
                                                        <span className="font-mono font-medium text-foreground tabular-nums">
                                                            {moneyFromNumber(
                                                                Number(value),
                                                            )}
                                                        </span>
                                                    </div>
                                                )}
                                            />
                                        }
                                    />
                                    <Bar
                                        dataKey="expenses"
                                        fill="var(--color-expenses)"
                                        radius={[0, 4, 4, 0]}
                                    />
                                </BarChart>
                            </ChartContainer>
                        ) : (
                            <EmptyPanel>
                                Expense category bars appear after at least one
                                expense is recorded.
                            </EmptyPanel>
                        )}
                    </CardContent>
                </Card>

                <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
                    <Card>
                        <CardHeader>
                            <CardTitle>Recent ledger entries</CardTitle>
                            <CardDescription>
                                Income and expense entries sorted by transaction
                                date.
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <AdminRecordsDataTable
                                data={transactions}
                                columns={columns}
                                searchPlaceholder="Search finance entries..."
                                emptyMessage="No finance ledger entries match this view."
                                globalFilterFn={(row, _columnId, filterValue) =>
                                    [
                                        row.original.description,
                                        row.original.directionLabel,
                                        row.original.fundName,
                                        row.original.expenseCategoryName,
                                        row.original.signedAmountDisplay,
                                        row.original.transactionDate,
                                        row.original.paymentMethodLabel,
                                        row.original.payee,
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
                        <Card>
                            <CardHeader>
                                <CardTitle>Fund income</CardTitle>
                                <CardDescription>
                                    Donations, offerings, and ledger income by
                                    fund.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                {fundTotals.map((fund) => (
                                    <SummaryRow
                                        key={fund.id}
                                        label={fund.name}
                                        value={fund.incomeAmountDisplay}
                                        context={`Offerings ${moneyFromDecimal(fund.offeringAmount)} | ledger ${moneyFromDecimal(fund.ledgerAmount)}`}
                                    />
                                ))}
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader className="flex items-start justify-between gap-4 sm:flex-row sm:items-center">
                                <div className="grid gap-1">
                                    <CardTitle>Expense categories</CardTitle>
                                    <CardDescription>
                                        Spending grouped by active category.
                                    </CardDescription>
                                </div>
                                {can.manageFinance ? (
                                    <Button asChild variant="outline" size="sm">
                                        <Link
                                            href={expenseCategoryCreate()}
                                            prefetch
                                        >
                                            <Plus />
                                            Add category
                                        </Link>
                                    </Button>
                                ) : null}
                            </CardHeader>
                            <CardContent className="space-y-3">
                                {expenseTotals.map((category) => (
                                    <SummaryRow
                                        key={category.id}
                                        label={category.name}
                                        value={category.totalAmountDisplay}
                                        context={`${category.transactionCount} expenses`}
                                    />
                                ))}
                            </CardContent>
                        </Card>
                    </div>
                </div>

                <div className="grid gap-5 lg:grid-cols-2">
                    <Card>
                        <CardHeader>
                            <CardTitle>Sunday offering batches</CardTitle>
                            <CardDescription>
                                Anonymous basket totals recorded by service
                                date.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            {offeringBatches.length > 0 ? (
                                offeringBatches.map((batch) => (
                                    <SummaryRow
                                        key={batch.id}
                                        label={batch.fundName}
                                        value={batch.amountDisplay}
                                        context={`${batch.serviceDate ?? 'No date'} | counted by ${batch.countedBy ?? 'unknown'}`}
                                    />
                                ))
                            ) : (
                                <EmptyPanel>
                                    No Sunday offering batches are recorded in
                                    this view.
                                </EmptyPanel>
                            )}
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Date summaries</CardTitle>
                            <CardDescription>
                                Income, expenses, and net movement by recent
                                finance date.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            {dateSummaries.length > 0 ? (
                                dateSummaries.map((summary) => (
                                    <SummaryRow
                                        key={summary.label}
                                        label={summary.label}
                                        value={summary.netAmountDisplay}
                                        context={`${summary.incomeAmountDisplay} income | ${summary.expenseAmountDisplay} expenses`}
                                    />
                                ))
                            ) : (
                                <EmptyPanel>
                                    No finance activity is available for date
                                    summaries yet.
                                </EmptyPanel>
                            )}
                        </CardContent>
                    </Card>
                </div>
            </div>
        </>
    );
}

function SummaryRow({
    label,
    value,
    context,
}: {
    label: string;
    value: string;
    context: string;
}) {
    return (
        <div className="rounded-lg border bg-muted/30 p-4 text-sm">
            <div className="flex items-center justify-between gap-3">
                <div className="min-w-0 font-medium break-words">{label}</div>
                <div className="shrink-0 font-semibold">{value}</div>
            </div>
            <p className="mt-1 text-muted-foreground">{context}</p>
        </div>
    );
}

function EmptyPanel({ children }: { children: string }) {
    return (
        <div className="rounded-lg border border-dashed bg-muted/20 p-4 text-sm leading-6 text-muted-foreground">
            {children}
        </div>
    );
}

function moneyFromDecimal(value: string): string {
    return moneyFromNumber(Number(value));
}

function moneyFromNumber(value: number): string {
    return `PHP ${value.toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    })}`;
}

function formatShortDate(label: string): string {
    const date = new Date(label);

    if (Number.isNaN(date.getTime())) {
        return label;
    }

    return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
    });
}

function formatCompactMoney(value: number): string {
    if (value >= 1000000) {
        return `PHP ${(value / 1000000).toFixed(1)}M`;
    }

    if (value >= 1000) {
        return `PHP ${(value / 1000).toFixed(0)}K`;
    }

    return `PHP ${value.toFixed(0)}`;
}

FinanceIndex.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: dashboard() },
        { title: 'Finance', href: financeIndex() },
    ],
};
