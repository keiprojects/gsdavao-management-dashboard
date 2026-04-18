import { Head, Link } from '@inertiajs/react';
import {
    ArrowLeft,
    BadgeDollarSign,
    CalendarDays,
    CreditCard,
    Landmark,
    ReceiptText,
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
import { index as financeIndex } from '@/routes/finance';
import type { FinanceShowPageProps } from '@/types';

export default function FinanceShow({
    transaction,
    status,
}: FinanceShowPageProps) {
    const isExpense = transaction.direction === 'expense';

    return (
        <>
            <Head title={transaction.description} />

            <div className="flex flex-1 flex-col gap-6 overflow-x-auto p-4 md:p-6">
                <section className="overflow-hidden rounded-lg border bg-linear-to-br from-cyan-50 via-background to-amber-50 shadow-sm dark:from-cyan-950/20 dark:via-background dark:to-amber-950/20">
                    <div className="grid gap-6 px-6 py-8 md:px-8 xl:grid-cols-[minmax(0,1fr)_320px]">
                        <div className="space-y-4">
                            <div className="space-y-3">
                                <h1 className="text-3xl font-semibold tracking-tight">
                                    {transaction.signedAmountDisplay}
                                </h1>
                                <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm text-muted-foreground">
                                    <span>{transaction.directionLabel}</span>
                                    <span>
                                        {transaction.transactionDate ??
                                            'No date'}
                                    </span>
                                    {transaction.isOfferingBatch ? (
                                        <span>Offering batch</span>
                                    ) : null}
                                </div>
                                <p className="max-w-3xl text-sm leading-6 text-muted-foreground md:text-base">
                                    {transaction.description}
                                </p>
                            </div>

                            <Button asChild variant="outline">
                                <Link href={financeIndex()} prefetch>
                                    <ArrowLeft />
                                    Return to finance
                                </Link>
                            </Button>
                        </div>

                        <Card className="border-white/70 bg-white/85 shadow-sm dark:border-white/10 dark:bg-black/20">
                            <CardHeader>
                                <CardTitle>Record status</CardTitle>
                                <CardDescription>
                                    Review-only finance detail.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-3 text-sm text-foreground/80">
                                <div className="rounded-lg border bg-muted/40 p-4">
                                    Recorded by{' '}
                                    {transaction.recordedByName ??
                                        'Unknown staff'}
                                </div>
                                <div className="rounded-lg border bg-muted/40 p-4">
                                    Updated {transaction.updatedAt ?? 'Unknown'}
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
                    <Card>
                        <CardHeader>
                            <CardTitle>Ledger details</CardTitle>
                            <CardDescription>
                                Core accounting reference fields for this
                                transaction.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="grid gap-4 md:grid-cols-2">
                            <DetailTile
                                icon={isExpense ? ReceiptText : Landmark}
                                label="Direction"
                                value={transaction.directionLabel}
                            />
                            <DetailTile
                                icon={BadgeDollarSign}
                                label={isExpense ? 'Category' : 'Fund'}
                                value={
                                    transaction.expenseCategoryName ??
                                    transaction.fundName ??
                                    'Unallocated'
                                }
                            />
                            <DetailTile
                                icon={CalendarDays}
                                label="Date"
                                value={
                                    transaction.transactionDate ??
                                    'Not recorded'
                                }
                            />
                            <DetailTile
                                icon={CreditCard}
                                label="Payment"
                                value={transaction.paymentMethodLabel}
                            />
                            <DetailTile
                                icon={CreditCard}
                                label="Reference"
                                value={
                                    transaction.paymentReference ??
                                    'Unavailable'
                                }
                            />
                            <DetailTile
                                icon={UserRound}
                                label="Payee or source"
                                value={transaction.payee ?? 'Unavailable'}
                            />
                            <div className="rounded-lg border bg-muted/40 p-4 text-sm md:col-span-2">
                                <div className="mb-2 font-medium">Notes</div>
                                <p className="leading-6 text-muted-foreground">
                                    {transaction.notes ?? 'Unavailable'}
                                </p>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Linked context</CardTitle>
                            <CardDescription>
                                Offering batch and audit-friendly context.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4 text-sm text-foreground/80">
                            <div className="rounded-lg border bg-muted/40 p-4">
                                <div className="mb-2 font-medium">
                                    Offering batch
                                </div>
                                {transaction.isOfferingBatch ? (
                                    <p className="leading-6 text-muted-foreground">
                                        Service date{' '}
                                        {transaction.offeringBatchServiceDate ??
                                            'unknown'}
                                        ; counted by{' '}
                                        {transaction.offeringBatchCountedBy ??
                                            'unknown'}
                                        .
                                    </p>
                                ) : (
                                    <p className="leading-6 text-muted-foreground">
                                        This transaction is not linked to a
                                        Sunday offering batch.
                                    </p>
                                )}
                            </div>

                            <div className="rounded-lg border bg-muted/40 p-4">
                                <div className="mb-2 font-medium">
                                    Record dates
                                </div>
                                <p>
                                    Created:{' '}
                                    {transaction.createdAt ?? 'Unknown'}
                                </p>
                                <p>
                                    Updated:{' '}
                                    {transaction.updatedAt ?? 'Unknown'}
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

FinanceShow.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: dashboard() },
        { title: 'Finance', href: financeIndex() },
        { title: 'Finance details', href: financeIndex() },
    ],
};
