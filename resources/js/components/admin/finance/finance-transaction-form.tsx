import { Form, Link } from '@inertiajs/react';
import { ArrowLeft, Plus, Save } from 'lucide-react';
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
    FinanceDirectionOption,
    FinanceOption,
    FinancePaymentMethodOption,
} from '@/types';
import type { RouteFormDefinition } from '@/wayfinder';

const selectClassName =
    'border-input focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:border-destructive dark:bg-input/30 flex h-9 w-full rounded-md border bg-transparent px-3 py-1 text-sm shadow-xs outline-none transition-[color,box-shadow] focus-visible:ring-[3px]';
const textareaClassName =
    'border-input placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:border-destructive dark:bg-input/30 flex min-h-24 w-full rounded-md border bg-transparent px-3 py-2 text-sm shadow-xs outline-none transition-[color,box-shadow] focus-visible:ring-[3px]';

type FinanceTransactionFormProps = {
    title: string;
    description: string;
    submitLabel: string;
    formAction: RouteFormDefinition<'post'>;
    funds: FinanceOption[];
    expenseCategories: FinanceOption[];
    paymentMethods: FinancePaymentMethodOption[];
    directions: FinanceDirectionOption[];
    defaultDirection?: 'income' | 'expense';
    cancelHref: string;
    categoryCreateHref?: string;
};

export function FinanceTransactionForm({
    title,
    description,
    submitLabel,
    formAction,
    funds,
    expenseCategories,
    paymentMethods,
    directions,
    defaultDirection = 'income',
    cancelHref,
    categoryCreateHref,
}: FinanceTransactionFormProps) {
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
                                    <div className="space-y-2">
                                        <Label htmlFor="direction">
                                            Direction
                                        </Label>
                                        <select
                                            id="direction"
                                            name="direction"
                                            defaultValue={defaultDirection}
                                            className={cn(
                                                selectClassName,
                                                errors.direction
                                                    ? 'border-destructive'
                                                    : undefined,
                                            )}
                                        >
                                            {directions.map((direction) => (
                                                <option
                                                    key={direction.value}
                                                    value={direction.value}
                                                >
                                                    {direction.label}
                                                </option>
                                            ))}
                                        </select>
                                        <InputError
                                            message={errors.direction}
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="transaction_date">
                                            Date
                                        </Label>
                                        <Input
                                            id="transaction_date"
                                            type="date"
                                            name="transaction_date"
                                            aria-invalid={
                                                errors.transaction_date
                                                    ? true
                                                    : undefined
                                            }
                                        />
                                        <InputError
                                            message={errors.transaction_date}
                                        />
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
                                        <Label htmlFor="fund_id">Fund</Label>
                                        <select
                                            id="fund_id"
                                            name="fund_id"
                                            defaultValue=""
                                            className={cn(
                                                selectClassName,
                                                errors.fund_id
                                                    ? 'border-destructive'
                                                    : undefined,
                                            )}
                                        >
                                            <option value="">
                                                No fund allocation
                                            </option>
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
                                        <div className="flex items-center justify-between gap-3">
                                            <Label htmlFor="expense_category_id">
                                                Expense category
                                            </Label>
                                            {categoryCreateHref ? (
                                                <Button
                                                    asChild
                                                    type="button"
                                                    variant="ghost"
                                                    size="sm"
                                                    className="h-7 px-2"
                                                >
                                                    <Link
                                                        href={
                                                            categoryCreateHref
                                                        }
                                                        prefetch
                                                    >
                                                        <Plus />
                                                        Add
                                                    </Link>
                                                </Button>
                                            ) : null}
                                        </div>
                                        <select
                                            id="expense_category_id"
                                            name="expense_category_id"
                                            defaultValue=""
                                            className={cn(
                                                selectClassName,
                                                errors.expense_category_id
                                                    ? 'border-destructive'
                                                    : undefined,
                                            )}
                                        >
                                            <option value="">
                                                No expense category
                                            </option>
                                            {expenseCategories.map(
                                                (category) => (
                                                    <option
                                                        key={category.id}
                                                        value={category.id}
                                                    >
                                                        {category.name}
                                                    </option>
                                                ),
                                            )}
                                        </select>
                                        <InputError
                                            message={errors.expense_category_id}
                                        />
                                    </div>

                                    <div className="space-y-2 md:col-span-2">
                                        <Label htmlFor="description">
                                            Description
                                        </Label>
                                        <Input
                                            id="description"
                                            name="description"
                                            aria-invalid={
                                                errors.description
                                                    ? true
                                                    : undefined
                                            }
                                        />
                                        <InputError
                                            message={errors.description}
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="payee">
                                            Payee or source
                                        </Label>
                                        <Input
                                            id="payee"
                                            name="payee"
                                            aria-invalid={
                                                errors.payee ? true : undefined
                                            }
                                        />
                                        <InputError message={errors.payee} />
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
                                        disabled={
                                            processing ||
                                            paymentMethods.length === 0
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

            <Card>
                <CardHeader>
                    <CardTitle>Ledger boundaries</CardTitle>
                    <CardDescription>
                        Donations stay in the donations module; this ledger
                        captures other income and expenses.
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4 text-sm leading-6 text-muted-foreground">
                    <div className="rounded-lg border bg-muted/40 p-4">
                        Use income for non-donation receipts such as refunds,
                        reimbursements, or facility use income.
                    </div>
                    <div className="rounded-lg border bg-muted/40 p-4">
                        Use expense for spending that should reduce net finance
                        movement.
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
