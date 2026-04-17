import { Head } from '@inertiajs/react';
import MemberController from '@/actions/App/Http/Controllers/Admin/MemberController';
import { MemberForm } from '@/components/admin/members/member-form';
import { dashboard } from '@/routes';
import { index as householdsIndex } from '@/routes/households';
import {
    create as membersCreate,
    index as membersIndex,
} from '@/routes/members';
import type { MemberFormPageProps } from '@/types';

export default function CreateMember({
    member,
    households,
    membershipStatuses,
}: MemberFormPageProps) {
    return (
        <>
            <Head title="Create member" />

            <div className="flex flex-1 flex-col gap-6 overflow-x-auto p-4 md:p-6">
                <section className="overflow-hidden rounded-lg border bg-gradient-to-br from-sky-50 via-background to-emerald-50 px-6 py-8 shadow-sm dark:from-sky-950/20 dark:via-background dark:to-emerald-950/20">
                    <h1 className="text-3xl font-semibold tracking-tight">
                        Add member
                    </h1>
                    <p className="mt-3 max-w-3xl text-sm leading-6 text-muted-foreground md:text-base">
                        Create a people-directory record with contact details,
                        status, and optional household assignment.
                    </p>
                </section>

                <MemberForm
                    title="Member profile"
                    description="Only core identity and contact fields are required."
                    submitLabel="Create member"
                    formAction={MemberController.store.form()}
                    member={member}
                    households={households}
                    membershipStatuses={membershipStatuses}
                    cancelHref={membersIndex().url}
                    auxiliaryHref={householdsIndex().url}
                    auxiliaryLabel="Review households"
                />
            </div>
        </>
    );
}

CreateMember.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: dashboard() },
        { title: 'Members', href: membersIndex() },
        { title: 'Create member', href: membersCreate() },
    ],
};
