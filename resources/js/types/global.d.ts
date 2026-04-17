import type { AdminSharedProps } from '@/types/admin';
import type { Auth } from '@/types/auth';

declare module '@inertiajs/core' {
    export interface InertiaConfig {
        sharedPageProps: {
            name: string;
            auth: Auth;
            admin: AdminSharedProps;
            sidebarOpen: boolean;
            [key: string]: unknown;
        };
    }
}
