import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

type AdminEmptyStateProps = {
    icon: LucideIcon;
    title: string;
    description: string;
    action?: ReactNode;
};

export function AdminEmptyState({
    icon: Icon,
    title,
    description,
    action,
}: AdminEmptyStateProps) {
    return (
        <div className="rounded-lg border border-dashed bg-muted/20 p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-4">
                    <div className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-background shadow-sm">
                        <Icon className="size-5 text-muted-foreground" />
                    </div>
                    <div className="space-y-1">
                        <h3 className="font-semibold">{title}</h3>
                        <p className="max-w-2xl text-sm leading-6 text-muted-foreground">
                            {description}
                        </p>
                    </div>
                </div>

                {action ? <div className="shrink-0">{action}</div> : null}
            </div>
        </div>
    );
}
