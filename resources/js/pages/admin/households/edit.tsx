import { Head } from '@inertiajs/react';
import HouseholdController from '@/actions/App/Http/Controllers/Admin/HouseholdController';
import { HouseholdForm } from '@/components/admin/households/household-form';
import { dashboard } from '@/routes';
import {
    index as householdsIndex,
    show as householdsShow,
} from '@/routes/households';
import { index as membersIndex } from '@/routes/members';
import type { HouseholdFormPageProps } from '@/types';

export default function EditHousehold({ household }: HouseholdFormPageProps) {
    if (!household) {
        return null;
    }

    return (
        <>
            <Head title={`Edit ${household.name}`} />

            <div className="flex flex-1 flex-col gap-6 overflow-x-auto p-4 md:p-6">
                <section className="overflow-hidden rounded-lg border bg-gradient-to-br from-emerald-50 via-background to-sky-50 px-6 py-8 shadow-sm dark:from-emerald-950/20 dark:via-background dark:to-sky-950/20">
                    <h1 className="text-3xl font-semibold tracking-tight">
                        Edit {household.name}
                    </h1>
                    <p className="mt-3 max-w-3xl text-sm leading-6 text-muted-foreground md:text-base">
                        Update the shared household record used across member
                        detail pages.
                    </p>
                </section>

                <HouseholdForm
                    title="Household details"
                    description="Changes flow immediately to the household detail page and linked member summaries."
                    submitLabel="Save household"
                    formAction={HouseholdController.update.form({
                        household: household.id,
                    })}
                    household={household}
                    cancelHref={householdsShow({ household: household.id }).url}
                    auxiliaryHref={membersIndex().url}
                    auxiliaryLabel="Review members"
                />
            </div>
        </>
    );
}

EditHousehold.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: dashboard() },
        { title: 'Households', href: householdsIndex() },
        { title: 'Edit household', href: householdsIndex() },
    ],
};
