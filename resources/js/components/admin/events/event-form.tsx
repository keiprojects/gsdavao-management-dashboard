import { Form, Link } from '@inertiajs/react';
import { ArrowLeft, CalendarClock, MapPin, Save } from 'lucide-react';
import { useState } from 'react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { EventFormData, EventTypeOption } from '@/types';
import type { MinistryOption } from '@/types/ministries';
import type { RouteFormDefinition } from '@/wayfinder';

const selectClassName =
    'border-input focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:border-destructive dark:bg-input/30 flex h-10 w-full rounded-md border bg-background px-3 py-2 text-sm shadow-xs outline-none transition-[color,box-shadow] focus-visible:ring-[3px]';

const textareaClassName =
    'border-input placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:border-destructive dark:bg-input/30 flex min-h-24 w-full rounded-md border bg-transparent px-3 py-2 text-sm shadow-xs outline-none transition-[color,box-shadow] focus-visible:ring-[3px]';

type EventFormProps = {
    title: string;
    description: string;
    submitLabel: string;
    formAction: RouteFormDefinition<'post'>;
    event: EventFormData | null;
    eventTypes: EventTypeOption[];
    ministries: MinistryOption[];
    cancelHref: string;
};

export function EventForm({
    title,
    description,
    submitLabel,
    formAction,
    event,
    eventTypes,
    ministries,
    cancelHref,
}: EventFormProps) {
    const [selectedEventType, setSelectedEventType] = useState(
        event?.eventType ?? (ministries.length > 0 ? 'ministry' : 'church_wide'),
    );
    const [selectedMinistryId, setSelectedMinistryId] = useState(
        event?.ministryId ? String(event.ministryId) : '',
    );
    const isMinistryEvent = selectedEventType === 'ministry';

    return (
        <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
            <Card>
                <CardHeader>
                    <CardTitle>{title}</CardTitle>
                    <CardDescription>{description}</CardDescription>
                </CardHeader>
                <CardContent>
                    <Form
                        {...formAction}
                        options={{ preserveScroll: true }}
                        className="space-y-6"
                    >
                        {({ errors, processing }) => (
                            <>
                                <div className="grid gap-4 md:grid-cols-2">
                                    <div className="space-y-2 md:col-span-2">
                                        <Label htmlFor="name">Event name</Label>
                                        <Input
                                            id="name"
                                            name="name"
                                            defaultValue={event?.name ?? ''}
                                            aria-invalid={
                                                errors.name ? true : undefined
                                            }
                                        />
                                        <InputError message={errors.name} />
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="event_type">
                                            Event type
                                        </Label>
                                        <select
                                            id="event_type"
                                            name="event_type"
                                            value={selectedEventType}
                                            onChange={(event) => {
                                                setSelectedEventType(
                                                    event.target.value,
                                                );

                                                if (
                                                    event.target.value !==
                                                    'ministry'
                                                ) {
                                                    setSelectedMinistryId('');
                                                }
                                            }}
                                            className={selectClassName}
                                            aria-invalid={
                                                errors.event_type
                                                    ? true
                                                    : undefined
                                            }
                                        >
                                            {eventTypes.map((eventType) => (
                                                <option
                                                    key={eventType.value}
                                                    value={eventType.value}
                                                >
                                                    {eventType.label}
                                                </option>
                                            ))}
                                        </select>
                                        <InputError
                                            message={errors.event_type}
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="ministry_id">
                                            Ministry
                                        </Label>
                                        <select
                                            id="ministry_id"
                                            name="ministry_id"
                                            value={selectedMinistryId}
                                            onChange={(event) => {
                                                setSelectedMinistryId(
                                                    event.target.value,
                                                );

                                                if (event.target.value !== '') {
                                                    setSelectedEventType(
                                                        'ministry',
                                                    );
                                                }
                                            }}
                                            required={isMinistryEvent}
                                            className={selectClassName}
                                            aria-invalid={
                                                errors.ministry_id
                                                    ? true
                                                    : undefined
                                            }
                                        >
                                            <option value="">
                                                Select ministry
                                            </option>
                                            {ministries.map((ministry) => (
                                                <option
                                                    key={ministry.id}
                                                    value={ministry.id}
                                                >
                                                    {ministry.name}
                                                </option>
                                            ))}
                                        </select>
                                        <InputError
                                            message={errors.ministry_id}
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="location">
                                            Location
                                        </Label>
                                        <Input
                                            id="location"
                                            name="location"
                                            defaultValue={event?.location ?? ''}
                                            aria-invalid={
                                                errors.location
                                                    ? true
                                                    : undefined
                                            }
                                        />
                                        <InputError message={errors.location} />
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="starts_at">
                                            Starts
                                        </Label>
                                        <Input
                                            id="starts_at"
                                            type="datetime-local"
                                            name="starts_at"
                                            defaultValue={
                                                event?.startsAtInput ?? ''
                                            }
                                            aria-invalid={
                                                errors.starts_at
                                                    ? true
                                                    : undefined
                                            }
                                        />
                                        <InputError
                                            message={errors.starts_at}
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="ends_at">Ends</Label>
                                        <Input
                                            id="ends_at"
                                            type="datetime-local"
                                            name="ends_at"
                                            defaultValue={
                                                event?.endsAtInput ?? ''
                                            }
                                            aria-invalid={
                                                errors.ends_at
                                                    ? true
                                                    : undefined
                                            }
                                        />
                                        <InputError message={errors.ends_at} />
                                    </div>

                                    <div className="space-y-2 md:col-span-2">
                                        <Label htmlFor="notes">Notes</Label>
                                        <textarea
                                            id="notes"
                                            name="notes"
                                            rows={5}
                                            defaultValue={event?.notes ?? ''}
                                            className={textareaClassName}
                                            aria-invalid={
                                                errors.notes ? true : undefined
                                            }
                                        />
                                        <InputError message={errors.notes} />
                                    </div>
                                </div>

                                <div className="flex flex-wrap items-center gap-3">
                                    <Button disabled={processing}>
                                        <Save />
                                        {submitLabel}
                                    </Button>
                                    <Button asChild variant="outline">
                                        <Link href={cancelHref} prefetch>
                                            <ArrowLeft />
                                            Cancel
                                        </Link>
                                    </Button>
                                </div>
                            </>
                        )}
                    </Form>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Event details</CardTitle>
                    <CardDescription>
                        Events provide the schedule anchor for calendar views
                        and optional attendance linkage.
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4 text-sm text-foreground/80">
                    <div className="rounded-lg border bg-muted/40 p-4">
                        <div className="mb-2 flex items-center gap-2 font-medium">
                            <CalendarClock className="size-4" />
                            Schedule
                        </div>
                        Start time is required. End time can stay empty for
                        open-ended gatherings.
                    </div>

                    <div className="rounded-lg border bg-muted/40 p-4">
                        <div className="mb-2 flex items-center gap-2 font-medium">
                            <MapPin className="size-4" />
                            Location
                        </div>
                        Location and notes are optional operational context for
                        staff.
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
