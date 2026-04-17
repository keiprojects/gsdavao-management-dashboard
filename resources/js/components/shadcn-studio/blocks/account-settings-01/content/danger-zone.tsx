import { Form } from '@inertiajs/react';
import { Trash2Icon } from 'lucide-react';
import { useRef } from 'react';
import ProfileController from '@/actions/App/Http/Controllers/Settings/ProfileController';
import InputError from '@/components/input-error';
import PasswordInput from '@/components/password-input';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';

const DangerZone = () => {
    const passwordInput = useRef<HTMLInputElement>(null);

    return (
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-3">
            <div className="flex flex-col space-y-1">
                <h3 className="font-semibold">Danger Zone</h3>
                <p className="text-sm text-muted-foreground">
                    Delete your account permanently. This action will remove all
                    your data and cannot be undone.
                </p>
            </div>

            <div className="space-y-6 lg:col-span-2">
                <Card>
                    <CardContent>
                        <div className="flex items-center justify-between gap-4 max-lg:flex-col">
                            <div className="space-y-1">
                                <h3 className="text-sm font-medium">
                                    Delete account
                                </h3>
                                <p className="text-sm text-muted-foreground">
                                    Delete your account permanently. This action
                                    will remove all your data and cannot be
                                    undone.
                                </p>
                            </div>
                            <Dialog>
                                <DialogTrigger asChild>
                                    <Button
                                        variant="outline"
                                        className="border-destructive! text-destructive! hover:bg-destructive/10! focus-visible:ring-destructive/20 max-lg:w-full dark:focus-visible:ring-destructive/40"
                                        data-test="delete-user-button"
                                    >
                                        <Trash2Icon />
                                        Delete
                                    </Button>
                                </DialogTrigger>
                                <DialogContent className="sm:max-w-md">
                                    <DialogHeader className="space-y-2">
                                        <DialogTitle>
                                            Delete account
                                        </DialogTitle>
                                        <div className="text-sm text-muted-foreground">
                                            Enter your password to permanently
                                            delete this account.
                                        </div>
                                    </DialogHeader>
                                    <Form
                                        {...ProfileController.destroy.form()}
                                        options={{ preserveScroll: true }}
                                        onError={() =>
                                            passwordInput.current?.focus()
                                        }
                                        resetOnSuccess
                                        className="space-y-6"
                                    >
                                        {({
                                            resetAndClearErrors,
                                            processing,
                                            errors,
                                        }) => (
                                            <>
                                                <div className="grid gap-2">
                                                    <Label
                                                        htmlFor="delete-password"
                                                        className="sr-only"
                                                    >
                                                        Password
                                                    </Label>
                                                    <PasswordInput
                                                        id="delete-password"
                                                        name="password"
                                                        ref={passwordInput}
                                                        placeholder="Password"
                                                        autoComplete="current-password"
                                                    />
                                                    <InputError
                                                        message={
                                                            errors.password
                                                        }
                                                    />
                                                </div>

                                                <DialogFooter className="mt-4 gap-4 sm:justify-end">
                                                    <DialogClose asChild>
                                                        <Button
                                                            type="button"
                                                            variant="outline"
                                                            onClick={() =>
                                                                resetAndClearErrors()
                                                            }
                                                        >
                                                            Cancel
                                                        </Button>
                                                    </DialogClose>
                                                    <Button
                                                        type="submit"
                                                        variant="destructive"
                                                        disabled={processing}
                                                        data-test="confirm-delete-user-button"
                                                    >
                                                        Delete
                                                    </Button>
                                                </DialogFooter>
                                            </>
                                        )}
                                    </Form>
                                </DialogContent>
                            </Dialog>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
};

export default DangerZone;
