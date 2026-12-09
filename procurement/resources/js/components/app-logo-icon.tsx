import type { ImgHTMLAttributes } from 'react';

export default function AppLogoIcon(
    props: ImgHTMLAttributes<HTMLImageElement>,
) {
    return (
        <img
            {...props}
            src="/images/procurewatch-seal.png"
            alt="Davao del Sur State College seal"
            className={`rounded-full object-cover ${props.className ?? ''}`}
        />
    );
}
