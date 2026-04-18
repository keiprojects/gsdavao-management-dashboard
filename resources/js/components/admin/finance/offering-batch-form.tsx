import { Form, Link } from '@inertiajs/react';
import { ArrowLeft, Save } from 'lucide-react';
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
    FinanceAttendanceSessionOption,
    FinanceEventOption,
    FinanceOption,
    FinancePaymentMethodOption,
} from '@/types';
import type { RouteFormDefinition } from '@/wayfinder';

const selectClassName =
    'border-input focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:border-destructive dark:bg-input/30 flex h-9 w-full rounded-md border bg-transparent px-3 py-1 text-sm shadow-xs outline-none transition-[color,box-shadow] focus-visible:ring-[3px]';
const textareaClassName =
    'border-input placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:border-destructive dark:bg-input/30 flex min-h-24 w-full rounded-md border bg-transparent px-3 py-2 text-sm shadow-xs outline-none transition-[color,box-shadow] focus-visible:ring-[3px]';

type OfferingBatchFormProps = {
    formAction: RouteFormDefinition<'post'>;
    funds: FinanceOption[];
    events: FinanceEventOption[];
    attendanceSessions: FinanceAttendanceSessionOption[];
    paymentMethods: FinancePaymentMethodOption[];
    cancelHref: string;
};

export function OfferingBatchForm({
    formAction,
    funds,
    events,
    attendanceSessions,
    paymentMethods,
    cancelHref,
}: OfferingBatchFormProps) {
    return (
        <Card>
            <CardHeader>
                <CardTitle>Offering batch</CardTitle>
                <CardDescription>
                    Record anonymous basket totals without requiring donor or
                    member identity.
                </CardDescription>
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
                                <div className="space-y-2">
                                    <Label htmlFor="fund_id">Fund</Label>
                                    <select
                                        id="fund_id"
                                        name="fund_id"
                                        defaultValue={funds[0]?.id ?? ''}
                                        className={cn(
                                            selectClassName,
                                            errors.fund_id
                                                ? 'border-destructive'
                                                : undefined,
                                        )}
                                    >
                                        {funds.map((fund) => (
                                            <option
                                                key={fund.id}
                                                value={fund.id}
                                            >
                                                {fund.name}
                                            </option>
                                        ))}
                                    </select>
                                    <InputError message={errors.fund_id} />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="service_date">
                                        Service date
                                    </Label>
                                    <Input
                                        id="service_date"
                                        type="date"
                                        name="service_date"
                                        aria-invalid={
                                            errors.service_date
                                                ? true
                                                : undefined
                                        }
                                    />
                                    <InputError message={errors.service_date} />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="amount">Amount</Label>
                                    <Input
                                        id="amount"
                                        type="number"
                                        name="amount"
                                        min="0.01"
                                        step="0.01"
                                        placeholder="0.00"
                                        aria-invalid={
                                            errors.amount ? true : undefined
                                        }
                                    />
                                    <InputError message={errors.amount} />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="payment_method">
                                        Payment method
                                    </Label>
                                    <select
                                        id="payment_method"
                                        name="payment_method"
                                        defaultValue="cash"
                                        className={cn(
                                            selectClassName,
                                            errors.payment_method
                                                ? 'border-destructive'
                                                : undefined,
                                        )}
                                    >
                                        {paymentMethods.map((method) => (
                                            <option
                                                key={method.value}
                                                value={method.value}
                                            >
                                                {method.label}
                                            </option>
                                        ))}
                                    </select>
                                    <InputError
                                        message={errors.payment_method}
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="event_id">Event</Label>
                                    <select
                                        id="event_id"
                                        name="event_id"
                                        defaultValue=""
                                        className={selectClassName}
                                    >
                                        <option value="">No event link</option>
                                        {events.map((event) => (
                                            <option
                                                key={event.id}
                                                value={event.id}
                                            >
                                                {event.name}
                                                {event.startsAt
                                                    ? ` | ${event.startsAt}`
                                                    : ''}
                                            </option>
                                        ))}
                                    </select>
                                    <InputError message={errors.event_id} />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="attendance_session_id">
                                        Attendance session
                                    </Label>
                                    <select
                                        id="attendance_session_id"
                                        name="attendance_session_id"
                                        defaultValue=""
                                        className={selectClassName}
                                    >
                                        <option value="">
                                            No attendance link
                                        </option>
                                        {attendanceSessions.map((session) => (
                                            <option
                                                key={session.id}
                                                value={session.id}
                                            >
                                                {session.name}
                                                {session.sessionDate
                                                    ? ` | ${session.sessionDate}`
                                                    : ''}
                                            </option>
                                        ))}
                                    </select>
                                    <InputError
                                        message={errors.attendance_session_id}
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="counted_by">
                                        Counted by
                                    </Label>
                                    <Input
                                        id="counted_by"
                                        name="counted_by"
                                        aria-invalid={
                                            errors.counted_by ? true : undefined
                                        }
                                    />
                                    <InputError message={errors.counted_by} />
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="payment_reference">
                                        Reference
                                    </Label>
                                    <Input
                                        id="payment_reference"
                                        name="payment_reference"
                                        aria-invalid={
                                            errors.payment_reference
                                                ? true
                                                : undefined
                                        }
                                    />
                                    <InputError
                                        message={errors.payment_reference}
                                    />
                                </div>

                                <div className="space-y-2 md:col-span-2">
                                    <Label htmlFor="notes">Notes</Label>
                                    <textarea
                                        id="notes"
                                        name="notes"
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
                                <Button
                                    disabled={processing || funds.length === 0}
                                >
                                    <Save />
                                    Record offering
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
    );
}
