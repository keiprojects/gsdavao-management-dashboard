export const profilePhotoUrl = (path: string | null | undefined) => {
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
