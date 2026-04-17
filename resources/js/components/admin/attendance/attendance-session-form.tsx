import { Form, Link } from '@inertiajs/react';
import { ArrowLeft, CalendarDays, Save, UserSquare2 } from 'lucide-react';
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
import { cn } from '@/lib/utils';
import type {
    AttendanceSessionFormData,
    AttendanceSessionTypeOption,
    EventOption,
} from '@/types';
import type { RouteFormDefinition } from '@/wayfinder';

const selectClassName =
    'border-input focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:border-destructive dark:bg-input/30 flex h-9 w-full rounded-md border bg-transparent px-3 py-1 text-sm shadow-xs outline-none transition-[color,box-shadow] focus-visible:ring-[3px]';
const textareaClassName =
    'border-input placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:border-destructive dark:bg-input/30 flex min-h-24 w-full rounded-md border bg-transparent px-3 py-2 text-sm shadow-xs outline-none transition-[color,box-shadow] focus-visible:ring-[3px]';

type AttendanceSessionFormProps = {
    title: string;
    description: string;
    submitLabel: string;
    formAction: RouteFormDefinition<'post'>;
    session: AttendanceSessionFormData | null;
    sessionTypes: AttendanceSessionTypeOption[];
    events: EventOption[];
    cancelHref: string;
};

export function AttendanceSessionForm({
    title,
    description,
    submitLabel,
    formAction,
    session,
    sessionTypes,
    events,
    cancelHref,
}: AttendanceSessionFormProps) {
    return (
        <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
            <Card className="py-0">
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
                                        <Label htmlFor="name">
                                            Session name
                                        </Label>
                                        <Input
                                            id="name"
                                            name="name"
                                            defaultValue={session?.name ?? ''}
                                            aria-invalid={
                                                errors.name ? true : undefined
                                            }
                                        />
                                        <InputError message={errors.name} />
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="session_type">
                                            Session type
                                        </Label>
                                        <select
                                            id="session_type"
                                            name="session_type"
                                            defaultValue={
                                                session?.sessionType ??
                                                sessionTypes[0]?.value
                                            }
                                            className={cn(
                                                selectClassName,
                                                errors.session_type
                                                    ? 'border-destructive'
                                                    : undefined,
                                            )}
                                        >
                                            {sessionTypes.map((type) => (
                                                <option
                                                    key={type.value}
                                                    value={type.value}
                                                >
                                                    {type.label}
                                                </option>
                                            ))}
                                        </select>
                                        <InputError
                                            message={errors.session_type}
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="session_date">
                                            Session date
                                        </Label>
                                        <Input
                                            id="session_date"
                                            type="date"
                                            name="session_date"
                                            defaultValue={
                                                session?.sessionDate ?? ''
                                            }
                                            aria-invalid={
                                                errors.session_date
                                                    ? true
                                                    : undefined
                                            }
                                        />
                                        <InputError
                                            message={errors.session_date}
                                        />
                                    </div>

                                    <div className="space-y-2 md:col-span-2">
                                        <Label htmlFor="event_id">
                                            Related event
                                        </Label>
                                        <select
                                            id="event_id"
                                            name="event_id"
                                            defaultValue={String(
                                                session?.eventId ?? '',
                                            )}
                                            className={cn(
                                                selectClassName,
                                                errors.event_id
                                                    ? 'border-destructive'
                                                    : undefined,
                                            )}
                                        >
                                            <option value="">
                                                No related event
                                            </option>
                                            {events.map((event) => (
                                                <option
                                                    key={event.id}
                                                    value={event.id}
                                                >
                                                    {event.name} |{' '}
                                                    {event.ministry} |{' '}
                                                    {event.startsAtDisplay}
                                                </option>
                                            ))}
                                        </select>
                                        <InputError message={errors.event_id} />
                                    </div>

                                    <div className="space-y-2 md:col-span-2">
                                        <Label htmlFor="notes">Notes</Label>
                                        <textarea
                                            id="notes"
                                            name="notes"
                                            defaultValue={session?.notes ?? ''}
                                            rows={5}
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

            <Card className="py-0">
                <CardHeader>
                    <CardTitle>Session types</CardTitle>
                    <CardDescription>
                        Types keep attendance summaries grouped while the
                        related event field connects sessions to calendar
                        records when useful.
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4 text-sm text-foreground/80">
                    <div className="rounded-lg border bg-muted/40 p-4">
                        <div className="mb-2 flex items-center gap-2 font-medium">
                            <UserSquare2 className="size-4" />
                            Attendance anchor
                        </div>
                        Create one session per trackable service, class, or
                        activity before recording member and guest counts.
                    </div>

                    <div className="rounded-lg border bg-muted/40 p-4">
                        <div className="mb-2 flex items-center gap-2 font-medium">
                            <CalendarDays className="size-4" />
                            Related event
                        </div>
                        Choose an event when the attendance session represents a
                        scheduled activity. Leave it empty for ordinary service
                        sessions.
                    </div>

                    <div className="rounded-lg border bg-muted/40 p-4">
                        <div className="mb-2 flex items-center gap-2 font-medium">
                            <UserSquare2 className="size-4" />
                            Available types
                        </div>
                        <div className="space-y-2">
                            {sessionTypes.map((type) => (
                                <p key={type.value}>
                                    <span className="font-medium">
                                        {type.label}:
                                    </span>{' '}
                                    {type.description}
                                </p>
                            ))}
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
