import { Head } from '@inertiajs/react';
import EventController from '@/actions/App/Http/Controllers/Admin/EventController';
import { EventForm } from '@/components/admin/events/event-form';
import { dashboard } from '@/routes';
import { create as eventsCreate, index as eventsIndex } from '@/routes/events';
import type { EventFormPageProps } from '@/types';

export default function CreateEvent({
    event,
    eventTypes,
    ministries,
}: EventFormPageProps) {
    return (
        <>
            <Head title="Create event" />

            <div className="flex flex-1 flex-col gap-6 overflow-x-auto p-4 md:p-6">
                <section className="overflow-hidden rounded-lg border bg-gradient-to-br from-rose-50 via-background to-sky-50 px-6 py-8 shadow-sm dark:from-rose-950/20 dark:via-background dark:to-sky-950/20">
                    <h1 className="text-3xl font-semibold tracking-tight">
                        Add event
                    </h1>
                    <p className="mt-3 max-w-3xl text-sm leading-6 text-muted-foreground md:text-base">
                        Create a scheduled church activity with type, time,
                        location, and notes for staff coordination.
                    </p>
                </section>

                <EventForm
                    title="Event record"
                    description="Name, type, and start time are required before the event appears on the calendar."
                    submitLabel="Create event"
                    formAction={EventController.store.form()}
                    event={event}
                    eventTypes={eventTypes}
                    ministries={ministries}
                    cancelHref={eventsIndex().url}
                />
            </div>
        </>
    );
}

CreateEvent.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: dashboard() },
        { title: 'Events', href: eventsIndex() },
        { title: 'Create event', href: eventsCreate() },
    ],
};
