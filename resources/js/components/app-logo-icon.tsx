import type { SVGAttributes } from 'react';

export default function AppLogoIcon(props: SVGAttributes<SVGElement>) {
    return (
        <svg {...props} viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
            <path d="M24 4L27 10H31L27 14V20H21V14L17 10H21L24 4Z" />
            <path d="M8 24.5L24 11L40 24.5V40C40 41.1046 39.1046 42 38 42H10C8.89543 42 8 41.1046 8 40V24.5Z" />
            <path
                d="M20 42V29H28V42"
                fill="var(--color-sidebar-primary, currentColor)"
            />
            <path
                d="M16 26H20V30H16V26Z"
                fill="var(--color-sidebar-primary, currentColor)"
            />
            <path
                d="M28 26H32V30H28V26Z"
                fill="var(--color-sidebar-primary, currentColor)"
            />
        </svg>
    );
}
