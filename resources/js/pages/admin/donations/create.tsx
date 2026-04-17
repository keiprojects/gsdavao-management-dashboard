import { Head } from '@inertiajs/react';
import DonationController from '@/actions/App/Http/Controllers/Admin/DonationController';
import { DonationForm } from '@/components/admin/donations/donation-form';
import { dashboard } from '@/routes';
import {
    create as donationsCreate,
    index as donationsIndex,
} from '@/routes/donations';
import type { DonationCreatePageProps } from '@/types';

export default function CreateDonation({
    funds,
    members,
    paymentMethods,
}: DonationCreatePageProps) {
    return (
        <>
            <Head title="Record donation" />

            <div className="flex flex-1 flex-col gap-6 overflow-x-auto p-4 md:p-6">
                <section className="overflow-hidden rounded-lg border bg-gradient-to-br from-emerald-50 via-background to-sky-50 px-6 py-8 shadow-sm dark:from-emerald-950/20 dark:via-background dark:to-sky-950/20">
                    <h1 className="text-3xl font-semibold tracking-tight">
                        Record donation
                    </h1>
                    <p className="mt-3 max-w-3xl text-sm leading-6 text-muted-foreground md:text-base">
                        Add a giving record with its fund, amount, date, donor
                        context, and optional payment reference.
                    </p>
                </section>

                <DonationForm
                    title="Giving record"
                    description="Fund, amount, date, and payment method are required before the donation appears in finance summaries."
                    submitLabel="Record donation"
                    formAction={DonationController.store.form()}
                    funds={funds}
                    members={members}
                    paymentMethods={paymentMethods}
                    cancelHref={donationsIndex().url}
                />
            </div>
        </>
    );
}

CreateDonation.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: dashboard() },
        { title: 'Donations', href: donationsIndex() },
        { title: 'Record donation', href: donationsCreate() },
    ],
};
