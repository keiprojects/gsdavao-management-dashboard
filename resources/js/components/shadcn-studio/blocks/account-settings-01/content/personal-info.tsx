import { Transition } from '@headlessui/react';
import { Form, Link, usePage } from '@inertiajs/react';
import { ImageIcon, TrashIcon, UploadCloudIcon } from 'lucide-react';
import type { ChangeEvent, KeyboardEvent } from 'react';
import { useEffect, useRef, useState } from 'react';
import ProfileController from '@/actions/App/Http/Controllers/Settings/ProfileController';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { profilePhotoUrl } from '@/lib/profile-photo';
import { send } from '@/routes/verification';

const countries = [
    {
        value: 'philippines',
        label: 'Philippines',
        flag: 'https://cdn.shadcnstudio.com/ss-assets/flags/philippines.png',
    },
    {
        value: 'india',
        label: 'India',
        flag: 'https://cdn.shadcnstudio.com/ss-assets/flags/india.png',
    },
    {
        value: 'china',
        label: 'China',
        flag: 'https://cdn.shadcnstudio.com/ss-assets/flags/china.png',
    },
    {
        value: 'korea',
        label: 'Korea',
        flag: 'https://cdn.shadcnstudio.com/ss-assets/flags/korea.png',
    },
    {
        value: 'romania',
        label: 'Romania',
        flag: 'https://cdn.shadcnstudio.com/ss-assets/flags/romania.png',
    },
];

const PersonalInfo = ({
    mustVerifyEmail,
    status,
}: {
    mustVerifyEmail: boolean;
    status?: string;
}) => {
    const { auth } = usePage().props;
    const inputRef = useRef<HTMLInputElement | null>(null);
    const [file, setFile] = useState<File | null>(null);
    const [preview, setPreview] = useState<string | null>(null);
    const avatarSrc =
        preview ?? auth.user.avatar ?? profilePhotoUrl(auth.user.profile_photo);

    useEffect(() => {
        if (!file) {
            const timeout = window.setTimeout(() => setPreview(null), 0);

            return () => clearTimeout(timeout);
        }

        const url = URL.createObjectURL(file);
        const timeout = window.setTimeout(() => setPreview(url), 0);

        return () => {
            clearTimeout(timeout);
            URL.revokeObjectURL(url);
        };
    }, [file]);

    const onSelect = (event: ChangeEvent<HTMLInputElement>) => {
        const selectedFile = event.target.files?.[0];

        if (!selectedFile) {
            return;
        }

        if (!selectedFile.type.startsWith('image/')) {
            window.alert('Please select an image file.');
            event.currentTarget.value = '';

            return;
        }

        if (selectedFile.size > 2 * 1024 * 1024) {
            window.alert('File must be smaller than 2MB.');
            event.currentTarget.value = '';

            return;
        }

        setFile(selectedFile);
    };

    const openPicker = () => inputRef.current?.click();

    const remove = () => {
        setFile(null);

        if (inputRef.current) {
            inputRef.current.value = '';
        }
    };

    return (
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-3">
            <div className="flex flex-col space-y-1">
                <h3 className="font-semibold">Personal Information</h3>
                <p className="text-sm text-muted-foreground">
                    Manage your personal information and account role.
                </p>
            </div>

            <div className="space-y-6 lg:col-span-2">
                <Form
                    {...ProfileController.update.form()}
                    options={{ preserveScroll: true }}
                    className="mx-auto space-y-6"
                >
                    {({ processing, recentlySuccessful, errors }) => (
                        <>
                            <div className="w-full space-y-2">
                                <Label>Your Avatar</Label>
                                <div className="flex flex-wrap items-center gap-4">
                                    <div
                                        role="button"
                                        tabIndex={0}
                                        aria-label="Upload your avatar"
                                        onClick={openPicker}
                                        onKeyDown={(
                                            event: KeyboardEvent<HTMLDivElement>,
                                        ) => {
                                            if (
                                                event.key === 'Enter' ||
                                                event.key === ' '
                                            ) {
                                                event.preventDefault();
                                                openPicker();
                                            }
                                        }}
                                        className="flex h-20 w-20 cursor-pointer items-center justify-center overflow-hidden rounded-full border border-dashed hover:opacity-95"
                                    >
                                        {avatarSrc ? (
                                            <img
                                                src={avatarSrc}
                                                alt={auth.user.name}
                                                className="h-full w-full object-cover"
                                            />
                                        ) : (
                                            <ImageIcon />
                                        )}
                                    </div>

                                    <div className="flex items-center gap-2">
                                        <input
                                            ref={inputRef}
                                            id="profile_photo"
                                            name="profile_photo"
                                            type="file"
                                            accept="image/*"
                                            className="hidden"
                                            onChange={onSelect}
                                        />
                                        <Button
                                            type="button"
                                            variant="outline"
                                            onClick={openPicker}
                                        >
                                            <UploadCloudIcon />
                                            Upload avatar
                                        </Button>
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            onClick={remove}
                                            disabled={!file}
                                            className="text-destructive"
                                        >
                                            <TrashIcon />
                                        </Button>
                                    </div>
                                </div>
                                <p className="text-sm text-muted-foreground">
                                    Pick a photo up to 2MB.
                                </p>
                                <InputError message={errors.profile_photo} />
                            </div>

                            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                                <div className="flex flex-col items-start gap-2">
                                    <Label htmlFor="name">
                                        Full Name
                                        <span className="text-destructive">
                                            *
                                        </span>
                                    </Label>
                                    <Input
                                        id="name"
                                        name="name"
                                        defaultValue={auth.user.name}
                                        autoComplete="name"
                                        placeholder="Full name"
                                        required
                                    />
                                    <InputError message={errors.name} />
                                </div>

                                <div className="flex flex-col items-start gap-2">
                                    <Label htmlFor="email">
                                        Email
                                        <span className="text-destructive">
                                            *
                                        </span>
                                    </Label>
                                    <Input
                                        id="email"
                                        name="email"
                                        type="email"
                                        defaultValue={auth.user.email}
                                        autoComplete="username"
                                        placeholder="Email address"
                                        required
                                    />
                                    <InputError message={errors.email} />
                                </div>

                                <div className="flex flex-col items-start gap-2">
                                    <Label htmlFor="mobile">Mobile</Label>
                                    <Input
                                        id="mobile"
                                        type="tel"
                                        placeholder="+63 912 345 6789"
                                    />
                                </div>

                                <div className="flex flex-col items-start gap-2">
                                    <Label htmlFor="country">Country</Label>
                                    <Select>
                                        <SelectTrigger
                                            id="country"
                                            className="w-full [&>span]:flex [&>span]:items-center [&>span]:gap-2 [&>span_svg]:shrink-0 [&>span_svg]:text-muted-foreground/80"
                                        >
                                            <SelectValue placeholder="Select country" />
                                        </SelectTrigger>
                                        <SelectContent className="max-h-100 [&_*[role=option]]:pr-8 [&_*[role=option]]:pl-2 [&_*[role=option]>span]:right-2 [&_*[role=option]>span]:left-auto [&_*[role=option]>span]:flex [&_*[role=option]>span]:items-center [&_*[role=option]>span]:gap-2 [&_*[role=option]>span>svg]:shrink-0 [&_*[role=option]>span>svg]:text-muted-foreground/80">
                                            {countries.map((country) => (
                                                <SelectItem
                                                    key={country.value}
                                                    value={country.value}
                                                >
                                                    <img
                                                        src={country.flag}
                                                        alt={`${country.label} flag`}
                                                        className="h-4 w-5"
                                                    />{' '}
                                                    <span className="truncate">
                                                        {country.label}
                                                    </span>
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="gender">Gender</Label>
                                    <Select>
                                        <SelectTrigger
                                            id="gender"
                                            className="w-full"
                                        >
                                            <SelectValue placeholder="Select a gender" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectGroup>
                                                <SelectItem value="male">
                                                    Male
                                                </SelectItem>
                                                <SelectItem value="female">
                                                    Female
                                                </SelectItem>
                                                <SelectItem value="other">
                                                    Other
                                                </SelectItem>
                                            </SelectGroup>
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="role">Role</Label>
                                    <Select>
                                        <SelectTrigger
                                            id="role"
                                            className="w-full"
                                        >
                                            <SelectValue placeholder="Select a role" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectGroup>
                                                <SelectItem value="church-admin">
                                                    Church Admin
                                                </SelectItem>
                                                <SelectItem value="staff">
                                                    Staff
                                                </SelectItem>
                                                <SelectItem value="finance">
                                                    Finance
                                                </SelectItem>
                                            </SelectGroup>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>

                            {mustVerifyEmail &&
                                auth.user.email_verified_at === null && (
                                    <div className="rounded-lg border bg-muted/25 p-4 text-sm text-muted-foreground">
                                        Your email address is unverified.{' '}
                                        <Link
                                            href={send()}
                                            as="button"
                                            className="font-medium text-foreground underline underline-offset-4"
                                        >
                                            Resend the verification email.
                                        </Link>
                                        {status ===
                                            'verification-link-sent' && (
                                            <div className="mt-2 font-medium text-green-600">
                                                A new verification link has been
                                                sent.
                                            </div>
                                        )}
                                    </div>
                                )}

                            <div className="flex justify-end gap-4">
                                <Button
                                    type="submit"
                                    disabled={processing}
                                    className="max-sm:w-full"
                                    data-test="update-profile-button"
                                >
                                    Save Changes
                                </Button>
                                <Transition
                                    show={recentlySuccessful}
                                    enter="transition ease-in-out"
                                    enterFrom="opacity-0"
                                    leave="transition ease-in-out"
                                    leaveTo="opacity-0"
                                >
                                    <p className="self-center text-sm text-muted-foreground">
                                        Saved
                                    </p>
                                </Transition>
                            </div>
                        </>
                    )}
                </Form>
            </div>
        </div>
    );
};

export default PersonalInfo;
