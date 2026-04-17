import { Head } from '@inertiajs/react';
import UserGeneral from '@/components/shadcn-studio/blocks/account-settings-01/account-settings-01';
import { edit } from '@/routes/profile';

export default function Profile({
    mustVerifyEmail,
    status,
}: {
    mustVerifyEmail: boolean;
    status?: string;
}) {
    return (
        <>
            <Head title="Profile settings" />

            <h1 className="sr-only">Profile settings</h1>

            <UserGeneral mustVerifyEmail={mustVerifyEmail} status={status} />
        </>
    );
}

Profile.layout = {
    breadcrumbs: [
        {
            title: 'Profile settings',
            href: edit(),
        },
    ],
};
