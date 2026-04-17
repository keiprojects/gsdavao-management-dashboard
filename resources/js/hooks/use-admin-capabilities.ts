import { usePage } from '@inertiajs/react';
import type { AdminCapabilities } from '@/types';

export function useAdminCapabilities(): AdminCapabilities {
    return usePage().props.admin.can;
}
