import { Form, Link } from '@inertiajs/react';
import { ArrowLeft, BadgeDollarSign, CreditCard, Save } from 'lucide-react';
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
    DonationFundOption,
    DonationMemberOption,
    DonationPaymentMethodOption,
} from '@/types';
import type { RouteFormDefinition } from '@/wayfinder';

const selectClassName =
    'border-input focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:border-destructive dark:bg-input/30 flex h-9 w-full rounded-md border bg-transparent px-3 py-1 text-sm shadow-xs outline-none transition-[color,box-shadow] focus-visible:ring-[3px]';
const textareaClassName =
    'border-input placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:border-destructive dark:bg-input/30 flex min-h-24 w-full rounded-md border bg-transparent px-3 py-2 text-sm shadow-xs outline-none transition-[color,box-shadow] focus-visible:ring-[3px]';

type DonationFormProps = {
    title: string;
    description: string;
    submitLabel: string;
    formAction: RouteFormDefinition<'post'>;
    funds: DonationFundOption[];
    members: DonationMemberOption[];
    paymentMethods: DonationPaymentMethodOption[];
    cancelHref: string;
};

export function DonationForm({
    title,
    description,
    submitLabel,
    formAction,
    funds,
    members,
    paymentMethods,
    cancelHref,
}: DonationFormProps) {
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
                                            {funds.length === 0 ? (
                                                <option value="">
                                                    No active funds
                                                </option>
                                            ) : null}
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
                                        <Label htmlFor="given_at">
                                            Giving date
                                        </Label>
                                        <Input
                                            id="given_at"
                                            type="date"
                                            name="given_at"
                                            aria-invalid={
                                                errors.given_at
                                                    ? true
                                                    : undefined
                                            }
                                        />
                                        <InputError message={errors.given_at} />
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
                                            defaultValue={
                                                paymentMethods[0]?.value ?? ''
                                            }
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
                                        <Label htmlFor="member_id">
                                            Linked member
                                        </Label>
                                        <select
                                            id="member_id"
                                            name="member_id"
                                            defaultValue=""
                                            className={cn(
                                                selectClassName,
                                                errors.member_id
                                                    ? 'border-destructive'
                                                    : undefined,
                                            )}
                                        >
                                            <option value="">
                                                Unlinked donation
                                            </option>
                                            {members.map((member) => (
                                                <option
                                                    key={member.id}
                                                    value={member.id}
                                                >
                                                    {member.fullName}
                                                    {member.email
                                                        ? ` | ${member.email}`
                                                        : ''}
                                                </option>
                                            ))}
                                        </select>
                                        <InputError
                                            message={errors.member_id}
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="donor_name">
                                            Donor name
                                        </Label>
                                        <Input
                                            id="donor_name"
                                            name="donor_name"
                                            aria-invalid={
                                                errors.donor_name
                                                    ? true
                                                    : undefined
                                            }
                                        />
                                        <InputError
                                            message={errors.donor_name}
                                        />
                                    </div>

                                    <div className="space-y-2 md:col-span-2">
                                        <Label htmlFor="payment_reference">
                                            Payment reference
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
                                        disabled={
                                            processing || funds.length === 0
                                        }
                                    >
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
                    <CardTitle>Finance notes</CardTitle>
                    <CardDescription>
                        Giving records stay internal to finance-authorized users
                        in this phase.
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4 text-sm text-foreground/80">
                    <div className="rounded-lg border bg-muted/40 p-4">
                        <div className="mb-2 flex items-center gap-2 font-medium">
                            <BadgeDollarSign className="size-4" />
                            Fund allocation
                        </div>
                        Each donation must be assigned to an active fund before
                        it can appear in summaries.
                    </div>

                    <div className="rounded-lg border bg-muted/40 p-4">
                        <div className="mb-2 flex items-center gap-2 font-medium">
                            <CreditCard className="size-4" />
                            Payment reference
                        </div>
                        Reference numbers are optional and can store check
                        numbers, bank transfer IDs, or internal receipt notes.
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
