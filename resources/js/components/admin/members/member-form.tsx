import { Form, Link } from '@inertiajs/react';
import { ArrowLeft, Home, Save, UploadCloud, Users } from 'lucide-react';
import type { ChangeEvent, ReactNode } from 'react';
import { useEffect, useRef, useState } from 'react';
import InputError from '@/components/input-error';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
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
    HouseholdOption,
    MemberFormData,
    MembershipStatusOption,
} from '@/types';
import type { RouteFormDefinition } from '@/wayfinder';

const selectClassName =
    'border-input focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:border-destructive dark:bg-input/30 flex h-10 w-full rounded-md border bg-background px-3 py-2 text-sm shadow-xs outline-none transition-[color,box-shadow] focus-visible:ring-[3px]';

const fieldClassName = 'space-y-2 md:col-span-1 lg:col-span-2';
const compactFieldClassName = 'space-y-2 md:col-span-1 lg:col-span-1';

const maritalStatusOptions = [
    { value: 'single', label: 'Single' },
    { value: 'married', label: 'Married' },
    { value: 'widowed', label: 'Widowed' },
];

const fieldValue = (value: string | null | undefined) => value ?? '';

const photoUrl = (path: string | null | undefined) => {
    if (!path) {
        return undefined;
    }

    if (
        path.startsWith('http') ||
        path.startsWith('/') ||
        path.startsWith('blob:')
    ) {
        return path;
    }

    return `/storage/${path}`;
};

type MemberFormProps = {
    title: string;
    description: string;
    submitLabel: string;
    formAction: RouteFormDefinition<'post'>;
    member: MemberFormData | null;
    households: HouseholdOption[];
    membershipStatuses: MembershipStatusOption[];
    cancelHref: string;
    auxiliaryHref: string;
    auxiliaryLabel: string;
};

type FormSectionProps = {
    title: string;
    description: string;
    children: ReactNode;
    gridClassName?: string;
};

type InlineFormSectionProps = FormSectionProps;

type FieldLabelProps = {
    htmlFor: string;
    children: ReactNode;
    required?: boolean;
};

function FieldLabel({ htmlFor, children, required = false }: FieldLabelProps) {
    return (
        <Label htmlFor={htmlFor}>
            {children}
            {required ? (
                <span className="ml-1 text-destructive" aria-hidden="true">
                    *
                </span>
            ) : null}
            {required ? <span className="sr-only"> required</span> : null}
        </Label>
    );
}

function FormSection({
    title,
    description,
    children,
    gridClassName,
}: FormSectionProps) {
    return (
        <fieldset className="space-y-5 rounded-lg border bg-background/70 p-4 md:p-5">
            <legend className="text-sm font-semibold">{title}</legend>
            <p className="-mt-3 text-sm leading-6 text-muted-foreground">
                {description}
            </p>

            <div
                className={cn(
                    'grid gap-4 md:grid-cols-2 lg:grid-cols-4',
                    gridClassName,
                )}
            >
                {children}
            </div>
        </fieldset>
    );
}

function InlineFormSection({
    title,
    description,
    children,
}: InlineFormSectionProps) {
    return (
        <fieldset className="grid gap-4 rounded-lg border bg-background/70 p-4 md:grid-cols-[minmax(0,260px)_minmax(0,1fr)] md:items-start md:p-5">
            <div className="space-y-1">
                <legend className="text-sm font-semibold">{title}</legend>
                <p className="text-sm leading-6 text-muted-foreground">
                    {description}
                </p>
            </div>

            <div className="min-w-0 md:max-w-lg">{children}</div>
        </fieldset>
    );
}

export function MemberForm({
    title,
    description,
    submitLabel,
    formAction,
    member,
    households,
    membershipStatuses,
    cancelHref,
    auxiliaryHref,
    auxiliaryLabel,
}: MemberFormProps) {
    const photoInputRef = useRef<HTMLInputElement | null>(null);
    const photoPreviewRef = useRef<string | null>(null);
    const [photoPreview, setPhotoPreview] = useState<string | null>(null);
    const [firstName, setFirstName] = useState(member?.firstName ?? '');
    const [lastName, setLastName] = useState(member?.lastName ?? '');

    useEffect(() => {
        return () => {
            if (photoPreviewRef.current) {
                URL.revokeObjectURL(photoPreviewRef.current);
            }
        };
    }, []);

    const avatarFallback =
        `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase() || 'M';
    const avatarSrc = photoPreview ?? photoUrl(member?.profilePhoto);

    const openPhotoPicker = () => photoInputRef.current?.click();

    const handlePhotoSelect = (event: ChangeEvent<HTMLInputElement>) => {
        const photo = event.target.files?.[0];

        if (!photo) {
            return;
        }

        if (!photo.type.startsWith('image/')) {
            window.alert('Please select an image file.');
            event.currentTarget.value = '';

            return;
        }

        if (photo.size > 2 * 1024 * 1024) {
            window.alert('Member photos must be smaller than 2MB.');
            event.currentTarget.value = '';

            return;
        }

        if (photoPreviewRef.current) {
            URL.revokeObjectURL(photoPreviewRef.current);
        }

        const previewUrl = URL.createObjectURL(photo);
        photoPreviewRef.current = previewUrl;
        setPhotoPreview(previewUrl);
    };

    return (
        <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
            <Card className="overflow-hidden py-0 shadow-xs">
                <CardHeader className="border-b bg-muted/20 py-5">
                    <CardTitle>{title}</CardTitle>
                    <CardDescription>{description}</CardDescription>
                </CardHeader>
                <CardContent className="py-6">
                    <Form
                        {...formAction}
                        options={{ preserveScroll: true }}
                        className="space-y-5"
                    >
                        {({ errors, processing }) => (
                            <>
                                <FormSection
                                    title="Identity"
                                    description="Use the legal name for records and an optional preferred name for display."
                                >
                                    <div className={compactFieldClassName}>
                                        <FieldLabel
                                            htmlFor="first_name"
                                            required
                                        >
                                            First name
                                        </FieldLabel>
                                        <Input
                                            id="first_name"
                                            name="first_name"
                                            defaultValue={
                                                member?.firstName ?? ''
                                            }
                                            onChange={(event) =>
                                                setFirstName(event.target.value)
                                            }
                                            aria-invalid={
                                                errors.first_name
                                                    ? true
                                                    : undefined
                                            }
                                        />
                                        <InputError
                                            message={errors.first_name}
                                        />
                                    </div>

                                    <div className={compactFieldClassName}>
                                        <FieldLabel
                                            htmlFor="last_name"
                                            required
                                        >
                                            Last name
                                        </FieldLabel>
                                        <Input
                                            id="last_name"
                                            name="last_name"
                                            defaultValue={
                                                member?.lastName ?? ''
                                            }
                                            onChange={(event) =>
                                                setLastName(event.target.value)
                                            }
                                            aria-invalid={
                                                errors.last_name
                                                    ? true
                                                    : undefined
                                            }
                                        />
                                        <InputError
                                            message={errors.last_name}
                                        />
                                    </div>

                                    <div className={compactFieldClassName}>
                                        <FieldLabel htmlFor="middle_name">
                                            Middle name
                                        </FieldLabel>
                                        <Input
                                            id="middle_name"
                                            name="middle_name"
                                            defaultValue={
                                                member?.middleName ?? ''
                                            }
                                        />
                                        <InputError
                                            message={errors.middle_name}
                                        />
                                    </div>

                                    <div className={compactFieldClassName}>
                                        <FieldLabel htmlFor="preferred_name">
                                            Preferred name
                                        </FieldLabel>
                                        <Input
                                            id="preferred_name"
                                            name="preferred_name"
                                            defaultValue={
                                                member?.preferredName ?? ''
                                            }
                                        />
                                        <InputError
                                            message={errors.preferred_name}
                                        />
                                    </div>
                                </FormSection>

                                <InlineFormSection
                                    title="Profile photo"
                                    description="A clear face photo helps staff recognize members quickly."
                                >
                                    <div className="space-y-2">
                                        <Label>Profile photo</Label>
                                        <div className="flex flex-col gap-4 rounded-lg border border-dashed bg-muted/20 p-4 sm:flex-row sm:items-center">
                                            <Avatar className="size-20 rounded-lg shadow-xs">
                                                <AvatarImage
                                                    src={avatarSrc}
                                                    alt={`${firstName} ${lastName}`.trim()}
                                                    className="object-cover"
                                                />
                                                <AvatarFallback className="rounded-md text-base font-semibold">
                                                    {avatarFallback}
                                                </AvatarFallback>
                                            </Avatar>

                                            <div className="flex min-w-0 flex-1 flex-col gap-3">
                                                <input
                                                    ref={photoInputRef}
                                                    id="profile_photo"
                                                    name="profile_photo"
                                                    type="file"
                                                    accept="image/*"
                                                    className="hidden"
                                                    onChange={handlePhotoSelect}
                                                />
                                                <div className="flex flex-wrap items-center gap-3">
                                                    <Button
                                                        type="button"
                                                        variant="outline"
                                                        onClick={
                                                            openPhotoPicker
                                                        }
                                                    >
                                                        <UploadCloud />
                                                        Upload photo
                                                    </Button>
                                                    <p className="text-sm text-muted-foreground">
                                                        JPG, PNG, or WebP up to
                                                        2MB.
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                        <InputError
                                            message={errors.profile_photo}
                                        />
                                    </div>
                                </InlineFormSection>

                                <FormSection
                                    title="Contact"
                                    description="Contact fields are optional, but make directory follow-up easier."
                                >
                                    <div className={compactFieldClassName}>
                                        <FieldLabel htmlFor="email">
                                            Email
                                        </FieldLabel>
                                        <Input
                                            id="email"
                                            type="email"
                                            name="email"
                                            defaultValue={member?.email ?? ''}
                                            aria-invalid={
                                                errors.email ? true : undefined
                                            }
                                        />
                                        <InputError message={errors.email} />
                                    </div>

                                    <div className={compactFieldClassName}>
                                        <FieldLabel htmlFor="phone">
                                            Phone
                                        </FieldLabel>
                                        <Input
                                            id="phone"
                                            name="phone"
                                            defaultValue={member?.phone ?? ''}
                                            aria-invalid={
                                                errors.phone ? true : undefined
                                            }
                                        />
                                        <InputError message={errors.phone} />
                                    </div>
                                </FormSection>

                                <FormSection
                                    title="Location"
                                    description="Keep address details consistent for household grouping and reports."
                                    gridClassName="lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(180px,240px)]"
                                >
                                    <div className={fieldClassName}>
                                        <FieldLabel htmlFor="address">
                                            Address
                                        </FieldLabel>
                                        <Input
                                            id="address"
                                            name="address"
                                            defaultValue={fieldValue(
                                                member?.address,
                                            )}
                                            aria-invalid={
                                                errors.address
                                                    ? true
                                                    : undefined
                                            }
                                        />
                                        <InputError message={errors.address} />
                                    </div>

                                    <div className={fieldClassName}>
                                        <FieldLabel htmlFor="city_municipality">
                                            City / Municipality
                                        </FieldLabel>
                                        <Input
                                            id="city_municipality"
                                            name="city_municipality"
                                            defaultValue={fieldValue(
                                                member?.cityMunicipality,
                                            )}
                                            aria-invalid={
                                                errors.city_municipality
                                                    ? true
                                                    : undefined
                                            }
                                        />
                                        <InputError
                                            message={errors.city_municipality}
                                        />
                                    </div>

                                    <div className={fieldClassName}>
                                        <FieldLabel htmlFor="province">
                                            Province
                                        </FieldLabel>
                                        <Input
                                            id="province"
                                            name="province"
                                            defaultValue={fieldValue(
                                                member?.province,
                                            )}
                                            aria-invalid={
                                                errors.province
                                                    ? true
                                                    : undefined
                                            }
                                        />
                                        <InputError message={errors.province} />
                                    </div>

                                    <div className="space-y-2 md:col-span-1 lg:col-span-1">
                                        <FieldLabel htmlFor="zipcode">
                                            Zip code
                                        </FieldLabel>
                                        <Input
                                            id="zipcode"
                                            name="zipcode"
                                            defaultValue={fieldValue(
                                                member?.zipcode,
                                            )}
                                            aria-invalid={
                                                errors.zipcode
                                                    ? true
                                                    : undefined
                                            }
                                        />
                                        <InputError message={errors.zipcode} />
                                    </div>
                                </FormSection>

                                <FormSection
                                    title="Dates and status"
                                    description="Status controls how this person appears in the people directory."
                                >
                                    <div className={compactFieldClassName}>
                                        <FieldLabel htmlFor="birth_date">
                                            Birth date
                                        </FieldLabel>
                                        <Input
                                            id="birth_date"
                                            type="date"
                                            name="birth_date"
                                            defaultValue={
                                                member?.birthDate ?? ''
                                            }
                                            aria-invalid={
                                                errors.birth_date
                                                    ? true
                                                    : undefined
                                            }
                                        />
                                        <InputError
                                            message={errors.birth_date}
                                        />
                                    </div>

                                    <div className={compactFieldClassName}>
                                        <FieldLabel htmlFor="marital_status">
                                            Marital status
                                        </FieldLabel>
                                        <select
                                            id="marital_status"
                                            name="marital_status"
                                            defaultValue={fieldValue(
                                                member?.maritalStatus,
                                            )}
                                            className={cn(
                                                selectClassName,
                                                errors.marital_status
                                                    ? 'border-destructive'
                                                    : undefined,
                                            )}
                                        >
                                            <option value="">
                                                Not recorded
                                            </option>
                                            {maritalStatusOptions.map(
                                                (status) => (
                                                    <option
                                                        key={status.value}
                                                        value={status.value}
                                                    >
                                                        {status.label}
                                                    </option>
                                                ),
                                            )}
                                        </select>
                                        <InputError
                                            message={errors.marital_status}
                                        />
                                    </div>

                                    <div className={compactFieldClassName}>
                                        <FieldLabel htmlFor="anniversary_date">
                                            Anniversary date
                                        </FieldLabel>
                                        <Input
                                            id="anniversary_date"
                                            type="date"
                                            name="anniversary_date"
                                            defaultValue={fieldValue(
                                                member?.anniversaryDate,
                                            )}
                                            aria-invalid={
                                                errors.anniversary_date
                                                    ? true
                                                    : undefined
                                            }
                                        />
                                        <InputError
                                            message={errors.anniversary_date}
                                        />
                                    </div>

                                    <div className={compactFieldClassName}>
                                        <FieldLabel
                                            htmlFor="membership_status"
                                            required
                                        >
                                            Membership status
                                        </FieldLabel>
                                        <select
                                            id="membership_status"
                                            name="membership_status"
                                            defaultValue={
                                                member?.membershipStatus ??
                                                membershipStatuses[0]?.value
                                            }
                                            className={cn(
                                                selectClassName,
                                                errors.membership_status
                                                    ? 'border-destructive'
                                                    : undefined,
                                            )}
                                        >
                                            {membershipStatuses.map(
                                                (status) => (
                                                    <option
                                                        key={status.value}
                                                        value={status.value}
                                                    >
                                                        {status.label}
                                                    </option>
                                                ),
                                            )}
                                        </select>
                                        <InputError
                                            message={errors.membership_status}
                                        />
                                    </div>
                                </FormSection>

                                <InlineFormSection
                                    title="Household"
                                    description="Link this member to an existing household, or leave them unassigned for now."
                                >
                                    <div className="space-y-2">
                                        <FieldLabel htmlFor="household_id">
                                            Household
                                        </FieldLabel>
                                        <select
                                            id="household_id"
                                            name="household_id"
                                            defaultValue={String(
                                                member?.householdId ?? '',
                                            )}
                                            className={cn(
                                                selectClassName,
                                                errors.household_id
                                                    ? 'border-destructive'
                                                    : undefined,
                                            )}
                                        >
                                            <option value="">Unassigned</option>
                                            {households.map((household) => (
                                                <option
                                                    key={household.id}
                                                    value={household.id}
                                                >
                                                    {household.name} (
                                                    {household.memberCount}{' '}
                                                    members)
                                                </option>
                                            ))}
                                        </select>
                                        <InputError
                                            message={errors.household_id}
                                        />
                                    </div>
                                </InlineFormSection>

                                <div className="flex flex-col-reverse gap-3 border-t pt-5 sm:flex-row sm:items-center sm:justify-end">
                                    <Button asChild variant="outline">
                                        <Link href={cancelHref} prefetch>
                                            <ArrowLeft />
                                            Cancel
                                        </Link>
                                    </Button>
                                    <Button disabled={processing}>
                                        <Save />
                                        {processing ? 'Saving...' : submitLabel}
                                    </Button>
                                </div>
                            </>
                        )}
                    </Form>
                </CardContent>
            </Card>

            <Card className="h-fit py-0 shadow-xs xl:sticky xl:top-6">
                <CardHeader className="border-b bg-muted/20 py-5">
                    <CardTitle>Directory notes</CardTitle>
                    <CardDescription>
                        Member records stay lightweight and connect to
                        households through an optional assignment.
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-5 py-5 text-sm text-foreground/80">
                    <div className="space-y-3">
                        <div className="flex items-center gap-2 font-medium text-foreground">
                            <Users className="size-4" />
                            Status options
                        </div>
                        <div className="space-y-3">
                            {membershipStatuses.map((status) => (
                                <p
                                    key={status.value}
                                    className="leading-6 text-muted-foreground"
                                >
                                    <span className="font-medium text-foreground">
                                        {status.label}:
                                    </span>{' '}
                                    {status.description}
                                </p>
                            ))}
                        </div>
                    </div>

                    <div className="space-y-2 border-t pt-5">
                        <div className="flex items-center gap-2 font-medium text-foreground">
                            <Home className="size-4" />
                            Household assignment
                        </div>
                        <p className="leading-6 text-muted-foreground">
                            Members can stay unassigned while household records
                            are still being created or cleaned up.
                        </p>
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
