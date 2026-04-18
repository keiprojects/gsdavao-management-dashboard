import { Form, Head, Link } from '@inertiajs/react';
import { ArrowLeft, Save } from 'lucide-react';
import ExpenseCategoryController from '@/actions/App/Http/Controllers/Admin/ExpenseCategoryController';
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
import { dashboard } from '@/routes';
import { index as financeIndex } from '@/routes/finance';
import { create as expenseCategoryCreate } from '@/routes/finance/expense-categories';
import { create as expenseCreate } from '@/routes/finance/expenses';

const textareaClassName =
    'border-input placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:border-destructive dark:bg-input/30 flex min-h-24 w-full rounded-md border bg-transparent px-3 py-2 text-sm shadow-xs outline-none transition-[color,box-shadow] focus-visible:ring-[3px]';

export default function CreateExpenseCategory() {
    return (
        <>
            <Head title="Add expense category" />

            <div className="flex flex-1 flex-col gap-6 overflow-x-auto p-4 md:p-6">
                <section className="overflow-hidden rounded-lg border bg-linear-to-br from-rose-50 via-background to-cyan-50 px-6 py-8 shadow-sm dark:from-rose-950/20 dark:via-background dark:to-cyan-950/20">
                    <h1 className="text-3xl font-semibold tracking-tight">
                        Add expense category
                    </h1>
                    <p className="mt-3 max-w-3xl text-sm leading-6 text-muted-foreground md:text-base">
                        Create a reusable spending category for expense entry
                        and finance summary grouping.
                    </p>
                </section>

                <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
                    <Card>
                        <CardHeader>
                            <CardTitle>Category details</CardTitle>
                            <CardDescription>
                                Category names must be unique so expense
                                summaries stay clear.
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Form
                                {...ExpenseCategoryController.store.form()}
                                options={{ preserveScroll: true }}
                                className="space-y-6"
                            >
                                {({ errors, processing }) => (
                                    <>
                                        <div className="grid gap-4">
                                            <div className="space-y-2">
                                                <Label htmlFor="name">
                                                    Name
                                                </Label>
                                                <Input
                                                    id="name"
                                                    name="name"
                                                    aria-invalid={
                                                        errors.name
                                                            ? true
                                                            : undefined
                                                    }
                                                />
                                                <InputError
                                                    message={errors.name}
                                                />
                                            </div>

                                            <div className="space-y-2">
                                                <Label htmlFor="description">
                                                    Description
                                                </Label>
                                                <textarea
                                                    id="description"
                                                    name="description"
                                                    rows={5}
                                                    className={
                                                        textareaClassName
                                                    }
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
                                        </div>

                                        <div className="flex flex-wrap items-center gap-3">
                                            <Button disabled={processing}>
                                                <Save />
                                                Add category
                                            </Button>
                                            <Button asChild variant="outline">
                                                <Link
                                                    href={expenseCreate()}
                                                    prefetch
                                                >
                                                    <ArrowLeft />
                                                    Back to expense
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
                            <CardTitle>Where it appears</CardTitle>
                            <CardDescription>
                                New categories become available immediately in
                                the expense form.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4 text-sm leading-6 text-muted-foreground">
                            <div className="rounded-lg border bg-muted/40 p-4">
                                Use category names that finance staff can scan
                                quickly, such as Utilities, Youth Ministry, or
                                Office Supplies.
                            </div>
                            <div className="rounded-lg border bg-muted/40 p-4">
                                Expense category totals feed the finance summary
                                cards and category bar chart.
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </>
    );
}

CreateExpenseCategory.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: dashboard() },
        { title: 'Finance', href: financeIndex() },
        { title: 'Record expense', href: expenseCreate() },
        { title: 'Add category', href: expenseCategoryCreate() },
    ],
};
