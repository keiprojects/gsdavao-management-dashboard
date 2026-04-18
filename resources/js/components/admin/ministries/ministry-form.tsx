import { Form, Link } from '@inertiajs/react';
import { ArrowLeft, Save, Users } from 'lucide-react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { MinistryFormData } from '@/types';
import type { RouteFormDefinition } from '@/wayfinder';

const textareaClassName =
    'border-input placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:border-destructive dark:bg-input/30 flex min-h-24 w-full rounded-md border bg-transparent px-3 py-2 text-sm shadow-xs outline-none transition-[color,box-shadow] focus-visible:ring-[3px]';

type MinistryFormProps = {
    title: string;
    description: string;
    submitLabel: string;
    formAction: RouteFormDefinition<'post'>;
    ministry: MinistryFormData | null;
    cancelHref: string;
};

export function MinistryForm({
    title,
    description,
    submitLabel,
    formAction,
    ministry,
    cancelHref,
}: MinistryFormProps) {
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
                                        <Label htmlFor="name">Name</Label>
                                        <Input
                                            id="name"
                                            name="name"
                                            defaultValue={ministry?.name ?? ''}
                                            aria-invalid={
                                                errors.name ? true : undefined
                                            }
                                        />
                                        <InputError message={errors.name} />
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="leader_name">
                                            Leader
                                        </Label>
                                        <Input
                                            id="leader_name"
                                            name="leader_name"
                                            defaultValue={
                                                ministry?.leaderName ?? ''
                                            }
                                            aria-invalid={
                                                errors.leader_name
                                                    ? true
                                                    : undefined
                                            }
                                        />
                                        <InputError
                                            message={errors.leader_name}
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="contact_email">
                                            Contact email
                                        </Label>
                                        <Input
                                            id="contact_email"
                                            name="contact_email"
                                            type="email"
                                            defaultValue={
                                                ministry?.contactEmail ?? ''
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

                                    <div className="space-y-2 md:col-span-2">
                                        <Label htmlFor="description">
                                            Description
                                        </Label>
                                        <textarea
                                            id="description"
                                            name="description"
                                            defaultValue={
                                                ministry?.description ?? ''
                                            }
                                            className={textareaClassName}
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

                                    <input
                                        type="hidden"
                                        name="is_active"
                                        value="0"
                                    />
                                    <label
                                        htmlFor="is_active"
                                        className="flex items-center gap-3 rounded-lg border bg-muted/20 p-4 text-sm"
                                    >
                                        <Checkbox
                                            id="is_active"
                                            name="is_active"
                                            value="1"
                                            defaultChecked={
                                                ministry?.isActive ?? true
                                            }
                                        />
                                        <span>Active ministry</span>
                                    </label>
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
                    <CardTitle>Roster ready</CardTitle>
                    <CardDescription>
                        Ministry records become the source for event ownership
                        and volunteer assignment validation.
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4 text-sm text-foreground/80">
                    <div className="rounded-lg border bg-muted/40 p-4">
                        <div className="mb-2 flex items-center gap-2 font-medium">
                            <Users className="size-4" />
                            Team membership
                        </div>
                        Add members from the ministry detail page after saving
                        the ministry profile.
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
