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

            <div className="flex flex-1 flex-col gap-6 overflow-x-auto px-4 py-5 md:px-6 lg:py-6">
                <section className="rounded-lg border bg-linear-to-br from-sky-50 via-background to-emerald-50 px-5 py-5 shadow-xs md:px-6 dark:from-sky-950/20 dark:via-background dark:to-emerald-950/20">
                    <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
                        <div className="max-w-3xl">
                            <p className="text-sm font-medium text-muted-foreground">
                                People directory
                            </p>
                            <h1 className="mt-2 text-3xl font-semibold tracking-tight">
                                Add member
                            </h1>
                            <p className="mt-3 text-sm leading-6 text-muted-foreground md:text-base">
                                Create a people-directory record with contact
                                details, status, and optional household
                                assignment.
                            </p>
                        </div>
                    </div>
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
