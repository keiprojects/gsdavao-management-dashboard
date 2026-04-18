import { Head } from '@inertiajs/react';
import OfferingBatchController from '@/actions/App/Http/Controllers/Admin/OfferingBatchController';
import { OfferingBatchForm } from '@/components/admin/finance/offering-batch-form';
import { dashboard } from '@/routes';
import { index as financeIndex } from '@/routes/finance';
import { create as offeringBatchCreate } from '@/routes/finance/offering-batches';
import type { OfferingBatchCreatePageProps } from '@/types';

export default function CreateOfferingBatch({
    funds,
    events,
    attendanceSessions,
    paymentMethods,
}: OfferingBatchCreatePageProps) {
    return (
        <>
            <Head title="Record Sunday offering" />

            <div className="flex flex-1 flex-col gap-6 overflow-x-auto p-4 md:p-6">
                <section className="overflow-hidden rounded-lg border bg-linear-to-br from-amber-50 via-background to-emerald-50 px-6 py-8 shadow-sm dark:from-amber-950/20 dark:via-background dark:to-emerald-950/20">
                    <h1 className="text-3xl font-semibold tracking-tight">
                        Record Sunday offering
                    </h1>
                    <p className="mt-3 max-w-3xl text-sm leading-6 text-muted-foreground md:text-base">
                        Add anonymous basket collection totals by service date
                        and fund without linking donor names.
                    </p>
                </section>

                <OfferingBatchForm
                    formAction={OfferingBatchController.store.form()}
                    funds={funds}
                    events={events}
                    attendanceSessions={attendanceSessions}
                    paymentMethods={paymentMethods}
                    cancelHref={financeIndex().url}
                />
            </div>
        </>
    );
}

CreateOfferingBatch.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: dashboard() },
        { title: 'Finance', href: financeIndex() },
        { title: 'Sunday offering', href: offeringBatchCreate() },
    ],
};
