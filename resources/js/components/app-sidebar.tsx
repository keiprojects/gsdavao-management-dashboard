import { Link } from '@inertiajs/react';
import {
    CalendarClock,
    HeartHandshake,
    Home,
    Landmark,
    LayoutGrid,
    Network,
    ScrollText,
    ShieldCheck,
    Users,
    UserSquare2,
} from 'lucide-react';
import AppLogo from '@/components/app-logo';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import { useAdminCapabilities } from '@/hooks/use-admin-capabilities';
import { dashboard } from '@/routes';
import { index as attendanceIndex } from '@/routes/attendance';
import { index as auditLogsIndex } from '@/routes/audit-logs';
import { index as donationsIndex } from '@/routes/donations';
import { index as eventsIndex } from '@/routes/events';
import { index as financeIndex } from '@/routes/finance';
import { index as householdsIndex } from '@/routes/households';
import { index as membersIndex } from '@/routes/members';
import { index as ministriesIndex } from '@/routes/ministries';
import { index as staffUsersIndex } from '@/routes/staff-users';
import type { AdminCapabilities, NavGroup, NavItem } from '@/types';

type AdminNavItem = NavItem & {
    capability?: keyof AdminCapabilities;
};

const navigationGroups: Array<NavGroup & { items: AdminNavItem[] }> = [
    {
        title: 'Overview',
        items: [
            {
                title: 'Dashboard',
                href: dashboard(),
                icon: LayoutGrid,
            },
        ],
    },
    {
        title: 'People',
        items: [
            {
                title: 'Members',
                href: membersIndex(),
                icon: Users,
                capability: 'members',
            },
            {
                title: 'Households',
                href: householdsIndex(),
                icon: Home,
                capability: 'households',
            },
        ],
    },
    {
        title: 'Operations',
        items: [
            {
                title: 'Attendance',
                href: attendanceIndex(),
                icon: UserSquare2,
                capability: 'attendance',
            },
            {
                title: 'Events',
                href: eventsIndex(),
                icon: CalendarClock,
                capability: 'events',
            },
            {
                title: 'Ministries',
                href: ministriesIndex(),
                icon: Network,
                capability: 'ministries',
            },
            {
                title: 'Donations',
                href: donationsIndex(),
                icon: HeartHandshake,
                capability: 'donations',
            },
            {
                title: 'Finance',
                href: financeIndex(),
                icon: Landmark,
                capability: 'finance',
            },
        ],
    },
    {
        title: 'Administration',
        items: [
            {
                title: 'Access',
                href: staffUsersIndex(),
                icon: ShieldCheck,
                match: 'startsWith',
                capability: 'access',
            },
            {
                title: 'Audit logs',
                href: auditLogsIndex(),
                icon: ScrollText,
                capability: 'auditLogs',
            },
        ],
    },
];

export function AppSidebar() {
    const can = useAdminCapabilities();
    const visibleNavigationGroups: Array<NavGroup & { items: AdminNavItem[] }> =
        navigationGroups
            .map((group): NavGroup & { items: AdminNavItem[] } => ({
                ...group,
                items: group.items.filter(
                    (item: AdminNavItem) =>
                        item.capability === undefined || can[item.capability],
                ),
            }))
            .filter((group) => group.items.length > 0);

    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href={dashboard()} prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent className="gap-2">
                {visibleNavigationGroups.map((group) => (
                    <NavMain
                        key={group.title}
                        title={group.title}
                        items={group.items}
                    />
                ))}
            </SidebarContent>

            <SidebarFooter>
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
