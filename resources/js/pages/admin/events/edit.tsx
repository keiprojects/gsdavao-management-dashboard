import { Head } from '@inertiajs/react';
import EventController from '@/actions/App/Http/Controllers/Admin/EventController';
import { EventForm } from '@/components/admin/events/event-form';
import { dashboard } from '@/routes';
import { index as eventsIndex, show as eventsShow } from '@/routes/events';
import type { EventFormPageProps } from '@/types';

export default function EditEvent({
    event,
    eventTypes,
    ministries,
}: EventFormPageProps) {
    if (!event) {
        return null;
    }

    return (
        <>
            <Head title={`Edit ${event.name}`} />

            <div className="flex flex-1 flex-col gap-6 overflow-x-auto p-4 md:p-6">
                <section className="overflow-hidden rounded-lg border bg-gradient-to-br from-rose-50 via-background to-sky-50 px-6 py-8 shadow-sm dark:from-rose-950/20 dark:via-background dark:to-sky-950/20">
                    <h1 className="text-3xl font-semibold tracking-tight">
                        Edit {event.name}
                    </h1>
                    <p className="mt-3 max-w-3xl text-sm leading-6 text-muted-foreground md:text-base">
                        Update the event schedule and operational details used
                        by event detail and attendance-link views.
                    </p>
                </section>

                <EventForm
                    title="Event record"
                    description="Changes apply immediately to the event detail page and attendance session selectors."
                    submitLabel="Save event"
                    formAction={EventController.update.form({
                        event: event.id,
                    })}
                    event={event}
                    eventTypes={eventTypes}
                    ministries={ministries}
                    cancelHref={eventsShow({ event: event.id }).url}
                />
            </div>
        </>
    );
}

EditEvent.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: dashboard() },
        { title: 'Events', href: eventsIndex() },
        { title: 'Edit event', href: eventsIndex() },
    ],
};
