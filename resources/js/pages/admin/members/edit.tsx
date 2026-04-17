import { Head } from '@inertiajs/react';
import MemberController from '@/actions/App/Http/Controllers/Admin/MemberController';
import { MemberForm } from '@/components/admin/members/member-form';
import { dashboard } from '@/routes';
import { index as householdsIndex } from '@/routes/households';
import { index as membersIndex, show as membersShow } from '@/routes/members';
import type { MemberFormPageProps } from '@/types';

export default function EditMember({
    member,
    households,
    membershipStatuses,
}: MemberFormPageProps) {
    if (!member) {
        return null;
    }

    return (
        <>
            <Head title={`Edit ${member.firstName} ${member.lastName}`} />

            <div className="flex flex-1 flex-col gap-6 overflow-x-auto p-4 md:p-6">
                <section className="overflow-hidden rounded-lg border bg-gradient-to-br from-sky-50 via-background to-emerald-50 px-6 py-8 shadow-sm dark:from-sky-950/20 dark:via-background dark:to-emerald-950/20">
                    <h1 className="text-3xl font-semibold tracking-tight">
                        Edit {member.firstName} {member.lastName}
                    </h1>
                    <p className="mt-3 max-w-3xl text-sm leading-6 text-muted-foreground md:text-base">
                        Update the profile, status, and household assignment for
                        this directory record.
                    </p>
                </section>

                <MemberForm
                    title="Member profile"
                    description="Changes apply immediately to the member profile and household detail pages."
                    submitLabel="Save member"
                    formAction={MemberController.update.form({
                        member: member.id,
                    })}
                    member={member}
                    households={households}
                    membershipStatuses={membershipStatuses}
                    cancelHref={membersShow({ member: member.id }).url}
                    auxiliaryHref={householdsIndex().url}
                    auxiliaryLabel="Review households"
                />
            </div>
        </>
    );
}

EditMember.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: dashboard() },
        { title: 'Members', href: membersIndex() },
        { title: 'Edit member', href: membersIndex() },
    ],
};
