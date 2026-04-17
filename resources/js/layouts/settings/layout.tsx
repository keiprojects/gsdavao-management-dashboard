import { Link } from '@inertiajs/react';
import type { PropsWithChildren } from 'react';
import {
    Tabs,
    TabsList,
    TabsTrigger,
} from '@/components/ui/tabs';
import { useCurrentUrl } from '@/hooks/use-current-url';
import { edit as editAppearance } from '@/routes/appearance';
import { edit } from '@/routes/profile';
import { edit as editSecurity } from '@/routes/security';
import type { NavItem } from '@/types';

const sidebarNavItems: NavItem[] = [
    {
        title: 'General',
        href: edit(),
        icon: null,
    },
    {
        title: 'Security',
        href: editSecurity(),
        icon: null,
    },
    {
        title: 'Appearance',
        href: editAppearance(),
        icon: null,
    },
];

export default function SettingsLayout({ children }: PropsWithChildren) {
    const { isCurrentOrParentUrl } = useCurrentUrl();
    const activeTab =
        sidebarNavItems.find((item) => isCurrentOrParentUrl(item.href))
            ?.title ?? sidebarNavItems[0].title;

    return (
        <div className="w-full py-8">
            <div className="mx-auto min-h-screen max-w-7xl px-4 sm:px-6 lg:px-8">
                <Tabs value={activeTab} className="gap-4">
                    <TabsList className="h-fit! w-full rounded-none border-b bg-transparent p-0 sm:justify-start">
                        {sidebarNavItems.map((item) => (
                            <TabsTrigger
                                key={item.title}
                                value={item.title}
                                asChild
                                className="rounded-none border-0 border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:shadow-none! dark:data-[state=active]:border-primary dark:data-[state=active]:bg-transparent sm:flex-0"
                            >
                                <Link href={item.href}>{item.title}</Link>
                            </TabsTrigger>
                        ))}
                    </TabsList>
                </Tabs>
                <div className="mt-4">{children}</div>
            </div>
        </div>
    );
}
