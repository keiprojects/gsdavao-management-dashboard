import { Head, Link } from '@inertiajs/react';
import type { InertiaLinkProps } from '@inertiajs/react';
import { ArrowRight, Clock3 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';

type PlaceholderAction = {
    title: string;
    description: string;
    href: NonNullable<InertiaLinkProps['href']>;
};

export type ModulePlaceholderPageProps = {
    pageTitle: string;
    badge: string;
    title: string;
    description: string;
    overview: string;
    actions: PlaceholderAction[];
    plannedCapabilities: string[];
    nextMilestone: string;
};

export function ModulePlaceholderPage({
    pageTitle,
    title,
    description,
    overview,
    actions,
    plannedCapabilities,
    nextMilestone,
}: ModulePlaceholderPageProps) {
    return (
        <>
            <Head title={pageTitle} />

            <div className="flex flex-1 flex-col gap-6 overflow-x-auto p-4 md:p-6">
                <section className="overflow-hidden rounded-lg border bg-gradient-to-br from-amber-50 via-background to-sky-50 shadow-sm dark:from-amber-950/20 dark:via-background dark:to-sky-950/20">
                    <div className="grid gap-6 px-6 py-8 md:px-8 xl:grid-cols-[minmax(0,1fr)_320px]">
                        <div className="space-y-4">
                            <div className="space-y-3">
                                <h1 className="text-3xl font-semibold tracking-tight">
                                    {title}
                                </h1>
                                <p className="max-w-3xl text-sm leading-6 text-muted-foreground md:text-base">
                                    {description}
                                </p>
                            </div>

                            <p className="max-w-3xl text-sm leading-6 text-foreground/80">
                                {overview}
                            </p>

                            <div className="flex flex-wrap gap-3">
                                {actions.map((action, index) => (
                                    <Button
                                        key={action.title}
                                        asChild
                                        variant={
                                            index === 0 ? 'default' : 'outline'
                                        }
                                    >
                                        <Link href={action.href} prefetch>
                                            {action.title}
                                            <ArrowRight />
                                        </Link>
                                    </Button>
                                ))}
                            </div>
                        </div>

                        <Card className="border-white/70 bg-white/85 py-0 shadow-sm dark:border-white/10 dark:bg-black/20">
                            <CardHeader>
                                <CardTitle>Phase 1 foundation</CardTitle>
                                <CardDescription>
                                    This entrypoint is now locked into the admin
                                    shell and ready for feature work.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-3 text-sm text-muted-foreground">
                                <p>Established for this module:</p>
                                <ul className="space-y-2 text-foreground/80">
                                    <li>Consistent `/admin/...` routing</li>
                                    <li>Predictable Inertia page placement</li>
                                    <li>
                                        Named routes generated through Wayfinder
                                    </li>
                                </ul>
                            </CardContent>
                        </Card>
                    </div>
                </section>

                <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
                    <Card className="py-0">
                        <CardHeader>
                            <CardTitle>Planned capabilities</CardTitle>
                            <CardDescription>
                                These are the next behaviors expected to land
                                here.
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <ul className="grid gap-3 md:grid-cols-2">
                                {plannedCapabilities.map((capability) => (
                                    <li
                                        key={capability}
                                        className="rounded-lg border bg-muted/40 px-4 py-3 text-sm"
                                    >
                                        {capability}
                                    </li>
                                ))}
                            </ul>
                        </CardContent>
                    </Card>

                    <Card className="py-0">
                        <CardHeader>
                            <CardTitle>Next milestone</CardTitle>
                            <CardDescription>
                                The roadmap keeps this module intentionally
                                sequential.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-3 text-sm">
                            <div className="flex items-start gap-3 rounded-lg border bg-muted/40 p-4">
                                <Clock3 className="mt-0.5 size-4 text-muted-foreground" />
                                <p className="leading-6 text-foreground/80">
                                    {nextMilestone}
                                </p>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </>
    );
}
