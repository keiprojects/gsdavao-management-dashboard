import { PlusIcon, XIcon } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface ConnectedAccount {
    id: string;
    name: string;
    iconUrl: string;
}

const initialAccounts: ConnectedAccount[] = [
    {
        id: 'google',
        name: 'Google',
        iconUrl: 'https://cdn.shadcnstudio.com/ss-assets/brand-logo/google-icon.png',
    },
    {
        id: 'slack',
        name: 'Slack',
        iconUrl: 'https://cdn.shadcnstudio.com/ss-assets/brand-logo/slack-icon.png',
    },
];

const ConnectAccount = () => {
    const [connectedAccounts, setConnectedAccounts] =
        useState<ConnectedAccount[]>(initialAccounts);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [appName, setAppName] = useState('');
    const [appUrl, setAppUrl] = useState('');
    const [appIconUrl, setAppIconUrl] = useState('');
    const [description, setDescription] = useState('');

    const handleRemoveAccount = (accountId: string) => {
        setConnectedAccounts((currentAccounts) =>
            currentAccounts.filter((account) => account.id !== accountId),
        );
    };

    const resetForm = () => {
        setAppName('');
        setAppUrl('');
        setAppIconUrl('');
        setDescription('');
    };

    const handleConnect = () => {
        if (!appName.trim() || !appUrl.trim()) {
            return;
        }

        const id = appName.toLowerCase().replace(/\s+/g, '-');

        setConnectedAccounts((currentAccounts) => [
            ...currentAccounts,
            {
                id,
                name: appName,
                iconUrl: appIconUrl.trim(),
            },
        ]);

        resetForm();
        setIsDialogOpen(false);
    };

    return (
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-3">
            <div className="flex flex-col">
                <h3 className="font-semibold text-foreground">
                    Connect Accounts
                </h3>
                <p className="text-sm text-muted-foreground">
                    Manage your connected accounts.
                </p>
            </div>

            <div className="space-y-4 lg:col-span-2">
                <div className="flex flex-wrap items-center gap-4">
                    {connectedAccounts.map((account) => (
                        <div
                            key={account.id}
                            className="flex w-fit items-center gap-3 rounded-md border p-2"
                        >
                            {account.iconUrl ? (
                                <img
                                    src={account.iconUrl}
                                    alt={account.name}
                                    className="size-4 rounded"
                                />
                            ) : (
                                <div className="flex size-4 items-center justify-center rounded bg-muted-foreground/10 text-sm font-medium text-muted-foreground">
                                    {account.name.charAt(0)}
                                </div>
                            )}

                            <p className="text-sm font-medium">
                                {account.name}
                            </p>
                            <Button
                                type="button"
                                size="icon"
                                variant="ghost"
                                className="size-7 rounded-md bg-primary/10 text-primary transition-colors focus:ring-2 focus:ring-offset-2 focus:outline-none"
                                aria-label={`Remove ${account.name}`}
                                onClick={() => handleRemoveAccount(account.id)}
                            >
                                <XIcon className="size-3" aria-hidden="true" />
                            </Button>
                        </div>
                    ))}

                    <Dialog
                        open={isDialogOpen}
                        onOpenChange={setIsDialogOpen}
                    >
                        <DialogTrigger asChild>
                            <Button
                                type="button"
                                variant="outline"
                                className="h-10.5"
                                onClick={() => setIsDialogOpen(true)}
                            >
                                <PlusIcon className="size-4" />
                                Add App
                            </Button>
                        </DialogTrigger>

                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle>Connect New App</DialogTitle>
                                <DialogDescription>
                                    Add a new integration by providing the
                                    details below.
                                </DialogDescription>
                            </DialogHeader>

                            <div className="grid gap-3 py-2">
                                <div className="grid gap-1">
                                    <Label htmlFor="app-name">App Name</Label>
                                    <Input
                                        id="app-name"
                                        value={appName}
                                        onChange={(event) =>
                                            setAppName(event.target.value)
                                        }
                                        placeholder="e.g., Zoom"
                                    />
                                </div>

                                <div className="grid gap-1">
                                    <Label htmlFor="app-url">
                                        App URL or Integration Key
                                    </Label>
                                    <Input
                                        id="app-url"
                                        value={appUrl}
                                        onChange={(event) =>
                                            setAppUrl(event.target.value)
                                        }
                                        placeholder="https://app.example.com or key_abc123"
                                    />
                                </div>

                                <div className="grid gap-1">
                                    <Label htmlFor="app-icon-url">
                                        Optional Icon URL
                                    </Label>
                                    <Input
                                        id="app-icon-url"
                                        value={appIconUrl}
                                        onChange={(event) =>
                                            setAppIconUrl(event.target.value)
                                        }
                                        placeholder="https://example.com/icon.png"
                                    />
                                </div>

                                <div className="grid gap-1">
                                    <Label htmlFor="app-description">
                                        Optional Description
                                    </Label>
                                    <Input
                                        id="app-description"
                                        value={description}
                                        onChange={(event) =>
                                            setDescription(event.target.value)
                                        }
                                        placeholder="Notes about this integration"
                                    />
                                </div>
                            </div>

                            <DialogFooter>
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => {
                                        resetForm();
                                        setIsDialogOpen(false);
                                    }}
                                >
                                    Cancel
                                </Button>
                                <Button
                                    type="button"
                                    onClick={handleConnect}
                                    disabled={!appName.trim() || !appUrl.trim()}
                                >
                                    Connect
                                </Button>
                            </DialogFooter>
                        </DialogContent>
                    </Dialog>
                </div>
                <p className="text-sm text-muted-foreground">
                    Connected accounts allow you to integrate with third-party
                    services for enhanced functionality.
                </p>
            </div>
        </div>
    );
};

export default ConnectAccount;
