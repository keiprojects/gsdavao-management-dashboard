import { Head } from '@inertiajs/react';
import FinanceController from '@/actions/App/Http/Controllers/Admin/FinanceController';
import { FinanceTransactionForm } from '@/components/admin/finance/finance-transaction-form';
import { dashboard } from '@/routes';
import {
    create as financeCreate,
    index as financeIndex,
} from '@/routes/finance';
import type { FinanceCreatePageProps } from '@/types';

export default function CreateFinanceTransaction({
    funds,
    expenseCategories,
    paymentMethods,
    directions,
}: FinanceCreatePageProps) {
    return (
        <>
            <Head title="Record income" />

            <div className="flex flex-1 flex-col gap-6 overflow-x-auto p-4 md:p-6">
                <section className="overflow-hidden rounded-lg border bg-linear-to-br from-cyan-50 via-background to-emerald-50 px-6 py-8 shadow-sm dark:from-cyan-950/20 dark:via-background dark:to-emerald-950/20">
                    <h1 className="text-3xl font-semibold tracking-tight">
                        Record income
                    </h1>
                    <p className="mt-3 max-w-3xl text-sm leading-6 text-muted-foreground md:text-base">
                        Add non-donation income or a direct ledger adjustment
                        with a finance date, method, and optional fund.
                    </p>
                </section>

                <FinanceTransactionForm
                    title="Ledger entry"
                    description="Income and expense entries appear together in the finance ledger."
                    submitLabel="Record entry"
                    formAction={FinanceController.store.form()}
                    funds={funds}
                    expenseCategories={expenseCategories}
                    paymentMethods={paymentMethods}
                    directions={directions}
                    defaultDirection="income"
                    cancelHref={financeIndex().url}
                />
            </div>
        </>
    );
}

CreateFinanceTransaction.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: dashboard() },
        { title: 'Finance', href: financeIndex() },
        { title: 'Record income', href: financeCreate() },
    ],
};
