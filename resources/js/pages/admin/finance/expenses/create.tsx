import { Head } from '@inertiajs/react';
import FinanceExpenseController from '@/actions/App/Http/Controllers/Admin/FinanceExpenseController';
import { FinanceTransactionForm } from '@/components/admin/finance/finance-transaction-form';
import { dashboard } from '@/routes';
import { index as financeIndex } from '@/routes/finance';
import { create as expenseCategoryCreate } from '@/routes/finance/expense-categories';
import { create as expenseCreate } from '@/routes/finance/expenses';
import type { ExpenseCreatePageProps } from '@/types';

export default function CreateExpense({
    funds,
    expenseCategories,
    paymentMethods,
}: ExpenseCreatePageProps) {
    return (
        <>
            <Head title="Record expense" />

            <div className="flex flex-1 flex-col gap-6 overflow-x-auto p-4 md:p-6">
                <section className="overflow-hidden rounded-lg border bg-linear-to-br from-rose-50 via-background to-amber-50 px-6 py-8 shadow-sm dark:from-rose-950/20 dark:via-background dark:to-amber-950/20">
                    <h1 className="text-3xl font-semibold tracking-tight">
                        Record expense
                    </h1>
                    <p className="mt-3 max-w-3xl text-sm leading-6 text-muted-foreground md:text-base">
                        Track church spending by category, payee, payment
                        method, optional fund, and reference.
                    </p>
                </section>

                <FinanceTransactionForm
                    title="Expense entry"
                    description="Expenses reduce net finance movement and are grouped by category."
                    submitLabel="Record expense"
                    formAction={FinanceExpenseController.store.form()}
                    funds={funds}
                    expenseCategories={expenseCategories}
                    paymentMethods={paymentMethods}
                    directions={[{ value: 'expense', label: 'Expense' }]}
                    defaultDirection="expense"
                    cancelHref={financeIndex().url}
                    categoryCreateHref={expenseCategoryCreate().url}
                />
            </div>
        </>
    );
}

CreateExpense.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: dashboard() },
        { title: 'Finance', href: financeIndex() },
        { title: 'Record expense', href: expenseCreate() },
    ],
};
