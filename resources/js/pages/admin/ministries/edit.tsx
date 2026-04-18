import { Head } from '@inertiajs/react';
import MinistryController from '@/actions/App/Http/Controllers/Admin/MinistryController';
import { MinistryForm } from '@/components/admin/ministries/ministry-form';
import { dashboard } from '@/routes';
import {
    index as ministriesIndex,
    show as ministriesShow,
} from '@/routes/ministries';
import type { MinistryFormPageProps } from '@/types';

export default function EditMinistry({ ministry }: MinistryFormPageProps) {
    if (!ministry) {
        return null;
    }

    return (
        <>
            <Head title={`Edit ${ministry.name}`} />

            <div className="flex flex-1 flex-col gap-6 overflow-x-auto p-4 md:p-6">
                <section className="overflow-hidden rounded-lg border bg-gradient-to-br from-emerald-50 via-background to-sky-50 px-6 py-8 shadow-sm dark:from-emerald-950/20 dark:via-background dark:to-sky-950/20">
                    <h1 className="text-3xl font-semibold tracking-tight">
                        Edit {ministry.name}
                    </h1>
                    <p className="mt-3 max-w-3xl text-sm leading-6 text-muted-foreground md:text-base">
                        Update the ministry profile used by rosters and
                        event-level scheduling.
                    </p>
                </section>

                <MinistryForm
                    title="Ministry record"
                    description="Changes apply to event selectors and ministry detail pages."
                    submitLabel="Save ministry"
                    formAction={MinistryController.update.form({
                        ministry: ministry.id,
                    })}
                    ministry={ministry}
                    cancelHref={ministriesShow({ ministry: ministry.id }).url}
                />
            </div>
        </>
    );
}

EditMinistry.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: dashboard() },
        { title: 'Ministries', href: ministriesIndex() },
        { title: 'Edit ministry', href: ministriesIndex() },
    ],
};
