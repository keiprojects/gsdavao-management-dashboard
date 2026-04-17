import { PlusIcon } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

const SocialUrl = () => {
    const [urls, setUrls] = useState<string[]>(['', '', '']);

    const addUrl = () =>
        setUrls((currentUrls) => [...currentUrls, '']);

    const updateUrl = (index: number, value: string) =>
        setUrls((currentUrls) =>
            currentUrls.map((url, currentIndex) =>
                currentIndex === index ? value : url,
            ),
        );

    return (
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-3">
            <div className="flex flex-col">
                <h3 className="font-semibold text-foreground">Social URLs</h3>
                <p className="text-sm text-muted-foreground">
                    Manage your social URLs.
                </p>
            </div>

            <div className="space-y-6 lg:col-span-2">
                <div className="space-y-4">
                    {urls.map((url, index) => (
                        <Input
                            key={index}
                            type="text"
                            placeholder="Link to social profile"
                            value={url}
                            onChange={(event) =>
                                updateUrl(index, event.target.value)
                            }
                        />
                    ))}
                </div>
                <div className="flex items-center justify-between gap-4 max-sm:flex-col">
                    <Button
                        type="button"
                        variant="outline"
                        onClick={addUrl}
                        className="max-sm:w-full"
                    >
                        <PlusIcon className="size-4" />
                        Add URL
                    </Button>
                    <Button type="submit" className="max-sm:w-full">
                        Save Changes
                    </Button>
                </div>
            </div>
        </div>
    );
};

export default SocialUrl;
