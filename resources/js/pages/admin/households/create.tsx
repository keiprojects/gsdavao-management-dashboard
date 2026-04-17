import { Head } from '@inertiajs/react';
import HouseholdController from '@/actions/App/Http/Controllers/Admin/HouseholdController';
import { HouseholdForm } from '@/components/admin/households/household-form';
import { dashboard } from '@/routes';
import {
    create as householdsCreate,
    index as householdsIndex,
} from '@/routes/households';
import { index as membersIndex } from '@/routes/members';
import type { HouseholdFormPageProps } from '@/types';

export default function CreateHousehold({ household }: HouseholdFormPageProps) {
    return (
        <>
            <Head title="Create household" />

            <div className="flex flex-1 flex-col gap-6 overflow-x-auto p-4 md:p-6">
                <section className="overflow-hidden rounded-lg border bg-gradient-to-br from-emerald-50 via-background to-sky-50 px-6 py-8 shadow-sm dark:from-emerald-950/20 dark:via-background dark:to-sky-950/20">
                    <h1 className="text-3xl font-semibold tracking-tight">
                        Add household
                    </h1>
                    <p className="mt-3 max-w-3xl text-sm leading-6 text-muted-foreground md:text-base">
                        Create a shared contact record that members can be
                        linked to from the people directory.
                    </p>
                </section>

                <HouseholdForm
                    title="Household details"
                    description="Keep the record focused on shared contact and location data."
                    submitLabel="Create household"
                    formAction={HouseholdController.store.form()}
                    household={household}
                    cancelHref={householdsIndex().url}
                    auxiliaryHref={membersIndex().url}
                    auxiliaryLabel="Review members"
                />
            </div>
        </>
    );
}

CreateHousehold.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: dashboard() },
        { title: 'Households', href: householdsIndex() },
        { title: 'Create household', href: householdsCreate() },
    ],
};
