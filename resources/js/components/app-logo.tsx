import AppLogoIcon from '@/components/app-logo-icon';

export default function AppLogo() {
    return (
        <>
            <div className="flex aspect-square size-9 items-center justify-center rounded-xl bg-sidebar-primary text-sidebar-primary-foreground shadow-sm ring-1 ring-sidebar-border/60">
                <AppLogoIcon className="size-5 fill-current text-white dark:text-sidebar-primary-foreground" />
            </div>
            <div className="ml-2 grid flex-1 text-left">
                <span className="truncate text-sm leading-tight font-semibold">
                    Church Admin
                </span>
                <span className="truncate text-xs text-sidebar-foreground/70">
                    Operations Dashboard
                </span>
            </div>
        </>
    );
}
