import { Head } from '@inertiajs/react';
import MinistryController from '@/actions/App/Http/Controllers/Admin/MinistryController';
import { MinistryForm } from '@/components/admin/ministries/ministry-form';
import { dashboard } from '@/routes';
import {
    create as ministriesCreate,
    index as ministriesIndex,
} from '@/routes/ministries';
import type { MinistryFormPageProps } from '@/types';

export default function CreateMinistry({ ministry }: MinistryFormPageProps) {
    return (
        <>
            <Head title="Create ministry" />

            <div className="flex flex-1 flex-col gap-6 overflow-x-auto p-4 md:p-6">
                <section className="overflow-hidden rounded-lg border bg-gradient-to-br from-emerald-50 via-background to-sky-50 px-6 py-8 shadow-sm dark:from-emerald-950/20 dark:via-background dark:to-sky-950/20">
                    <h1 className="text-3xl font-semibold tracking-tight">
                        Add ministry
                    </h1>
                    <p className="mt-3 max-w-3xl text-sm leading-6 text-muted-foreground md:text-base">
                        Create a reusable ministry team for rosters, events,
                        and volunteer scheduling.
                    </p>
                </section>

                <MinistryForm
                    title="Ministry record"
                    description="Name is required. Leader and contact details help staff coordinate the team."
                    submitLabel="Create ministry"
                    formAction={MinistryController.store.form()}
                    ministry={ministry}
                    cancelHref={ministriesIndex().url}
                />
            </div>
        </>
    );
}

CreateMinistry.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: dashboard() },
        { title: 'Ministries', href: ministriesIndex() },
        { title: 'Create ministry', href: ministriesCreate() },
    ],
};
