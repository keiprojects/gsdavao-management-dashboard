import { Transition } from '@headlessui/react';
import { Form } from '@inertiajs/react';
import {
    CheckIcon,
    EyeIcon,
    EyeOffIcon,
    MailIcon,
    XIcon,
} from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import SecurityController from '@/actions/App/Http/Controllers/Settings/SecurityController';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';

const requirements = [
    { regex: /.{12,}/, text: 'At least 12 characters' },
    { regex: /[a-z]/, text: 'At least 1 lowercase letter' },
    { regex: /[A-Z]/, text: 'At least 1 uppercase letter' },
    { regex: /[0-9]/, text: 'At least 1 number' },
    {
        regex: /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/,
        text: 'At least 1 special character',
    },
];

const EmailPass = () => {
    const passwordInput = useRef<HTMLInputElement>(null);
    const currentPasswordInput = useRef<HTMLInputElement>(null);
    const [isVisible, setIsVisible] = useState(false);
    const [password, setPassword] = useState('');

    const strength = useMemo(
        () =>
            requirements.map((requirement) => ({
                met: requirement.regex.test(password),
                text: requirement.text,
            })),
        [password],
    );
    const strengthScore = useMemo(
        () => strength.filter((requirement) => requirement.met).length,
        [strength],
    );

    const toggleVisibility = () =>
        setIsVisible((previousState) => !previousState);

    const getColor = (score: number) => {
        if (score === 0) {
            return 'bg-border';
        }

        if (score <= 1) {
            return 'bg-destructive';
        }

        if (score <= 2) {
            return 'bg-orange-500';
        }

        if (score <= 3) {
            return 'bg-amber-500';
        }

        if (score === 4) {
            return 'bg-yellow-400';
        }

        return 'bg-green-500';
    };

    const getText = (score: number) => {
        if (score === 0) {
            return 'Enter a password';
        }

        if (score <= 2) {
            return 'Weak password';
        }

        if (score <= 3) {
            return 'Medium password';
        }

        if (score === 4) {
            return 'Strong password';
        }

        return 'Very strong password';
    };

    return (
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-3">
            <div className="flex flex-col space-y-1">
                <h3 className="font-semibold">Email & Password</h3>
                <p className="text-sm text-muted-foreground">
                    Manage your password settings.
                </p>
            </div>

            <div className="lg:col-span-2">
                <Form
                    {...SecurityController.update.form()}
                    options={{ preserveScroll: true }}
                    resetOnError={[
                        'password',
                        'password_confirmation',
                        'current_password',
                    ]}
                    resetOnSuccess
                    onError={(errors) => {
                        if (errors.password) {
                            passwordInput.current?.focus();
                        }

                        if (errors.current_password) {
                            currentPasswordInput.current?.focus();
                        }
                    }}
                    onSuccess={() => setPassword('')}
                    className="mx-auto space-y-6"
                >
                    {({ errors, processing, recentlySuccessful }) => (
                        <>
                            <div className="w-full space-y-2">
                                <Label htmlFor="account-email-preview">
                                    Account email
                                </Label>
                                <div className="relative">
                                    <Input
                                        id="account-email-preview"
                                        type="email"
                                        placeholder="Email address"
                                        className="peer pr-9"
                                        disabled
                                    />
                                    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center justify-center pr-3 text-muted-foreground peer-disabled:opacity-50">
                                        <MailIcon className="size-4" />
                                        <span className="sr-only">Email</span>
                                    </div>
                                </div>
                                <p className="text-xs text-muted-foreground">
                                    Update your email in Personal Information.
                                </p>
                            </div>

                            <div className="w-full space-y-2">
                                <Label
                                    htmlFor="current_password"
                                    className="gap-1"
                                >
                                    Current Password
                                    <span className="text-destructive">*</span>
                                </Label>
                                <div className="relative">
                                    <Input
                                        id="current_password"
                                        ref={currentPasswordInput}
                                        name="current_password"
                                        type={isVisible ? 'text' : 'password'}
                                        placeholder="Password"
                                        className="pr-9"
                                        autoComplete="current-password"
                                    />
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon"
                                        onClick={toggleVisibility}
                                        className="absolute inset-y-0 right-0 rounded-l-none text-muted-foreground hover:bg-transparent focus-visible:ring-ring/50"
                                    >
                                        {isVisible ? (
                                            <EyeOffIcon />
                                        ) : (
                                            <EyeIcon />
                                        )}
                                        <span className="sr-only">
                                            {isVisible
                                                ? 'Hide password'
                                                : 'Show password'}
                                        </span>
                                    </Button>
                                </div>
                                <InputError message={errors.current_password} />
                            </div>

                            <div className="w-full space-y-2">
                                <Label htmlFor="password" className="gap-1">
                                    New Password
                                    <span className="text-destructive">*</span>
                                </Label>
                                <div className="relative mb-3">
                                    <Input
                                        id="password"
                                        ref={passwordInput}
                                        name="password"
                                        type={isVisible ? 'text' : 'password'}
                                        placeholder="Password"
                                        value={password}
                                        onChange={(event) =>
                                            setPassword(event.target.value)
                                        }
                                        className="pr-9"
                                        autoComplete="new-password"
                                    />
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon"
                                        onClick={toggleVisibility}
                                        className="absolute inset-y-0 right-0 rounded-l-none text-muted-foreground hover:bg-transparent focus-visible:ring-ring/50"
                                    >
                                        {isVisible ? (
                                            <EyeOffIcon />
                                        ) : (
                                            <EyeIcon />
                                        )}
                                        <span className="sr-only">
                                            {isVisible
                                                ? 'Hide password'
                                                : 'Show password'}
                                        </span>
                                    </Button>
                                </div>
                                <InputError message={errors.password} />

                                <div className="mb-4 flex h-1 w-full gap-1">
                                    {Array.from({ length: 5 }).map(
                                        (_, index) => (
                                            <span
                                                key={index}
                                                className={cn(
                                                    'h-full flex-1 rounded-full transition-all duration-500 ease-out',
                                                    index < strengthScore
                                                        ? getColor(
                                                              strengthScore,
                                                          )
                                                        : 'bg-border',
                                                )}
                                            />
                                        ),
                                    )}
                                </div>

                                <p className="text-sm font-medium text-foreground">
                                    {getText(strengthScore)}. Must contain:
                                </p>

                                <ul className="mb-4 space-y-1.5">
                                    {strength.map((requirement) => (
                                        <li
                                            key={requirement.text}
                                            className="flex items-center gap-2"
                                        >
                                            {requirement.met ? (
                                                <CheckIcon className="size-4 text-green-600 dark:text-green-400" />
                                            ) : (
                                                <XIcon className="size-4 text-muted-foreground" />
                                            )}
                                            <span
                                                className={cn(
                                                    'text-xs',
                                                    requirement.met
                                                        ? 'text-green-600 dark:text-green-400'
                                                        : 'text-muted-foreground',
                                                )}
                                            >
                                                {requirement.text}
                                                <span className="sr-only">
                                                    {requirement.met
                                                        ? ' - Requirement met'
                                                        : ' - Requirement not met'}
                                                </span>
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            </div>

                            <div className="w-full space-y-2">
                                <Label
                                    htmlFor="password_confirmation"
                                    className="gap-1"
                                >
                                    Confirm Password
                                    <span className="text-destructive">*</span>
                                </Label>
                                <Input
                                    id="password_confirmation"
                                    name="password_confirmation"
                                    type={isVisible ? 'text' : 'password'}
                                    placeholder="Confirm password"
                                    autoComplete="new-password"
                                />
                                <InputError
                                    message={errors.password_confirmation}
                                />
                            </div>

                            <div className="mt-6 flex justify-end gap-4">
                                <Button
                                    type="submit"
                                    disabled={processing}
                                    className="max-sm:w-full"
                                    data-test="update-password-button"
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

export default EmailPass;
