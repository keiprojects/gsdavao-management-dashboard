import { Form, Link } from '@inertiajs/react';
import { ArrowLeft, Home, Save, UploadCloud, Users } from 'lucide-react';
import type { ChangeEvent } from 'react';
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
    'border-input focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:border-destructive dark:bg-input/30 flex h-9 w-full rounded-md border bg-transparent px-3 py-1 text-sm shadow-xs outline-none transition-[color,box-shadow] focus-visible:ring-[3px]';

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
                                        <Label htmlFor="first_name">
                                            First name
                                        </Label>
                                        <Input
                                            id="first_name"
                                            name="first_name"
                                            defaultValue={
                                                member?.firstName ?? ''
                                            }
                                            onChange={(event) =>
                                                setFirstName(
                                                    event.target.value,
                                                )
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

                                    <div className="space-y-2">
                                        <Label htmlFor="last_name">
                                            Last name
                                        </Label>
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

                                    <div className="space-y-2">
                                        <Label htmlFor="middle_name">
                                            Middle name
                                        </Label>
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

                                    <div className="space-y-2">
                                        <Label htmlFor="preferred_name">
                                            Preferred name
                                        </Label>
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

                                    <div className="space-y-2 md:col-span-2">
                                        <Label>Profile photo</Label>
                                        <div className="flex flex-wrap items-center gap-4 rounded-lg border bg-muted/20 p-4">
                                            <Avatar className="size-16 rounded-md">
                                                <AvatarImage
                                                    src={avatarSrc}
                                                    alt={`${firstName} ${lastName}`.trim()}
                                                    className="object-cover"
                                                />
                                                <AvatarFallback className="rounded-md text-base font-semibold">
                                                    {avatarFallback}
                                                </AvatarFallback>
                                            </Avatar>

                                            <div className="flex flex-col gap-2">
                                                <input
                                                    ref={photoInputRef}
                                                    id="profile_photo"
                                                    name="profile_photo"
                                                    type="file"
                                                    accept="image/*"
                                                    className="hidden"
                                                    onChange={
                                                        handlePhotoSelect
                                                    }
                                                />
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    onClick={openPhotoPicker}
                                                >
                                                    <UploadCloud />
                                                    Upload photo
                                                </Button>
                                                <p className="text-xs text-muted-foreground">
                                                    JPG, PNG, or WebP up to 2MB.
                                                </p>
                                            </div>
                                        </div>
                                        <InputError
                                            message={errors.profile_photo}
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="email">Email</Label>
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

                                    <div className="space-y-2">
                                        <Label htmlFor="phone">Phone</Label>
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

                                    <div className="space-y-2 md:col-span-2">
                                        <Label htmlFor="address">Address</Label>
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

                                    <div className="space-y-2">
                                        <Label htmlFor="city_municipality">
                                            City / Municipality
                                        </Label>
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

                                    <div className="space-y-2">
                                        <Label htmlFor="province">
                                            Province
                                        </Label>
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

                                    <div className="space-y-2">
                                        <Label htmlFor="zipcode">
                                            Zip code
                                        </Label>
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

                                    <div className="space-y-2">
                                        <Label htmlFor="birth_date">
                                            Birth date
                                        </Label>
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

                                    <div className="space-y-2">
                                        <Label htmlFor="marital_status">
                                            Marital status
                                        </Label>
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

                                    <div className="space-y-2">
                                        <Label htmlFor="anniversary_date">
                                            Anniversary date
                                        </Label>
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

                                    <div className="space-y-2">
                                        <Label htmlFor="membership_status">
                                            Membership status
                                        </Label>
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

                                    <div className="space-y-2 md:col-span-2">
                                        <Label htmlFor="household_id">
                                            Household
                                        </Label>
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
                    <CardTitle>Directory notes</CardTitle>
                    <CardDescription>
                        Member records stay lightweight and connect to
                        households through an optional assignment.
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4 text-sm text-foreground/80">
                    <div className="rounded-lg border bg-muted/40 p-4">
                        <div className="mb-2 flex items-center gap-2 font-medium">
                            <Users className="size-4" />
                            Status options
                        </div>
                        <div className="space-y-2">
                            {membershipStatuses.map((status) => (
                                <p key={status.value}>
                                    <span className="font-medium">
                                        {status.label}:
                                    </span>{' '}
                                    {status.description}
                                </p>
                            ))}
                        </div>
                    </div>

                    <div className="rounded-lg border bg-muted/40 p-4">
                        <div className="mb-2 flex items-center gap-2 font-medium">
                            <Home className="size-4" />
                            Household assignment
                        </div>
                        Members can stay unassigned while household records are
                        still being created or cleaned up.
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
