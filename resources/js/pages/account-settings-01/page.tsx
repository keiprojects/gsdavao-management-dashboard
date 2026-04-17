import { Head } from '@inertiajs/react';
import UserGeneral from '@/components/shadcn-studio/blocks/account-settings-01/account-settings-01';

const AccountSettingsBlockPreview = () => {
    return (
        <>
            <Head title="Account Settings Block" />
            <div className="w-full py-8">
                <div className="mx-auto min-h-screen max-w-7xl px-4 sm:px-6 lg:px-8">
                    <UserGeneral mustVerifyEmail={false} />
                </div>
            </div>
        </>
    );
};

export default AccountSettingsBlockPreview;
