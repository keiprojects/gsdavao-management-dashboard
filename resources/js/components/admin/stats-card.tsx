import type { LucideIcon } from 'lucide-react';
import {
    MinusIcon,
    ShieldAlertIcon,
    TrendingDownIcon,
    TrendingUpIcon,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';

export type AdminStatsStatus = 'within' | 'observe' | 'exceed' | 'unknown';

const statusConfig: Record<
    AdminStatsStatus,
    {
        color: string;
        icon: ReactNode;
        label: string;
    }
> = {
    within: {
        color: 'bg-green-600/10 text-green-700 dark:bg-green-400/10 dark:text-green-400',
        icon: <TrendingUpIcon />,
        label: 'On Track',
    },
    observe: {
        color: 'bg-amber-600/10 text-amber-700 dark:bg-amber-400/10 dark:text-amber-400',
        icon: <MinusIcon />,
        label: 'Stable',
    },
    exceed: {
        color: 'bg-destructive/10 text-destructive',
        icon: <TrendingDownIcon />,
        label: 'At Risk',
    },
    unknown: {
        color: 'bg-sky-600/10 text-sky-700 dark:bg-sky-400/10 dark:text-sky-400',
        icon: <ShieldAlertIcon />,
        label: 'Under Review',
    },
};

export function AdminStatsGrid({
    className,
    children,
}: {
    className?: string;
    children: ReactNode;
}) {
    return (
        <section
            className={cn(
                'grid gap-4 sm:grid-cols-2 xl:grid-cols-4',
                className,
            )}
        >
            {children}
        </section>
    );
}

export function AdminStatsCard({
    title,
    value,
    status = 'observe',
    range,
    icon: Icon,
    className,
}: {
    title: string;
    value: string | number;
    status?: AdminStatsStatus;
    range: string;
    icon?: LucideIcon;
    className?: string;
}) {
    const config = statusConfig[status];

    return (
        <Card
            className={cn(
                'flex min-h-40 flex-col gap-4 p-6 transition hover:border-primary/30 hover:shadow-md',
                className,
            )}
        >
            <CardHeader className="flex-row items-start justify-between gap-4 px-0">
                <CardTitle className="text-sm font-semibold">{title}</CardTitle>
                {Icon ? (
                    <div className="flex size-8 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary">
                        <Icon className="size-4.5" />
                    </div>
                ) : null}
            </CardHeader>

            <CardContent className="flex flex-col gap-3 px-0">
                <p className="text-3xl font-semibold tracking-tight">{value}</p>
                <Badge
                    className={cn(
                        config.color,
                        'w-fit gap-1.5 border-transparent [&>svg]:size-3.5',
                    )}
                >
                    {config.icon}
                    <span>{config.label}:</span>
                    <span>{range}</span>
                </Badge>
            </CardContent>
        </Card>
    );
}
