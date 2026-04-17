import { Form, Link } from '@inertiajs/react';
import { ArrowLeft, Home, Save, Users } from 'lucide-react';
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
import type { HouseholdFormData } from '@/types';
import type { RouteFormDefinition } from '@/wayfinder';

type HouseholdFormProps = {
    title: string;
    description: string;
    submitLabel: string;
    formAction: RouteFormDefinition<'post'>;
    household: HouseholdFormData | null;
    cancelHref: string;
    auxiliaryHref: string;
    auxiliaryLabel: string;
};

export function HouseholdForm({
    title,
    description,
    submitLabel,
    formAction,
    household,
    cancelHref,
    auxiliaryHref,
    auxiliaryLabel,
}: HouseholdFormProps) {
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
                                            Household name
                                        </Label>
                                        <Input
                                            id="name"
                                            name="name"
                                            defaultValue={household?.name ?? ''}
                                            aria-invalid={
                                                errors.name ? true : undefined
                                            }
                                        />
                                        <InputError message={errors.name} />
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="contact_email">
                                            Contact email
                                        </Label>
                                        <Input
                                            id="contact_email"
                                            type="email"
                                            name="contact_email"
                                            defaultValue={
                                                household?.contactEmail ?? ''
                                            }
                                            aria-invalid={
                                                errors.contact_email
                                                    ? true
                                                    : undefined
                                            }
                                        />
                                        <InputError
                                            message={errors.contact_email}
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="contact_phone">
                                            Contact phone
                                        </Label>
                                        <Input
                                            id="contact_phone"
                                            name="contact_phone"
                                            defaultValue={
                                                household?.contactPhone ?? ''
                                            }
                                            aria-invalid={
                                                errors.contact_phone
                                                    ? true
                                                    : undefined
                                            }
                                        />
                                        <InputError
                                            message={errors.contact_phone}
                                        />
                                    </div>

                                    <div className="space-y-2 md:col-span-2">
                                        <Label htmlFor="address_line_one">
                                            Address line one
                                        </Label>
                                        <Input
                                            id="address_line_one"
                                            name="address_line_one"
                                            defaultValue={
                                                household?.addressLineOne ?? ''
                                            }
                                        />
                                        <InputError
                                            message={errors.address_line_one}
                                        />
                                    </div>

                                    <div className="space-y-2 md:col-span-2">
                                        <Label htmlFor="address_line_two">
                                            Address line two
                                        </Label>
                                        <Input
                                            id="address_line_two"
                                            name="address_line_two"
                                            defaultValue={
                                                household?.addressLineTwo ?? ''
                                            }
                                        />
                                        <InputError
                                            message={errors.address_line_two}
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="city">City</Label>
                                        <Input
                                            id="city"
                                            name="city"
                                            defaultValue={household?.city ?? ''}
                                        />
                                        <InputError message={errors.city} />
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="province">
                                            Province
                                        </Label>
                                        <Input
                                            id="province"
                                            name="province"
                                            defaultValue={
                                                household?.province ?? ''
                                            }
                                        />
                                        <InputError message={errors.province} />
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="postal_code">
                                            Postal code
                                        </Label>
                                        <Input
                                            id="postal_code"
                                            name="postal_code"
                                            defaultValue={
                                                household?.postalCode ?? ''
                                            }
                                        />
                                        <InputError
                                            message={errors.postal_code}
                                        />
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
                    <CardTitle>Household notes</CardTitle>
                    <CardDescription>
                        Household records anchor shared contact details and the
                        member grouping visible on profile pages.
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4 text-sm text-foreground/80">
                    <div className="rounded-lg border bg-muted/40 p-4">
                        <div className="mb-2 flex items-center gap-2 font-medium">
                            <Home className="size-4" />
                            Shared contact record
                        </div>
                        These details stay lightweight so the directory can
                        support real ministry work without a heavy family data
                        model yet.
                    </div>

                    <div className="rounded-lg border bg-muted/40 p-4">
                        <div className="mb-2 flex items-center gap-2 font-medium">
                            <Users className="size-4" />
                            Member associations
                        </div>
                        Members are attached from the member edit workflow, then
                        surfaced back on the household detail page.
                    </div>

                    <Button asChild variant="outline" className="w-full">
                        <Link href={auxiliaryHref} prefetch>
                            {auxiliaryLabel}
                        </Link>
                    </Button>
                </CardContent>
            </Card>
        </div>
    );
}
