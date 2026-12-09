import { usePage } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { TechBackground } from '@/components/tech-background';
import { SidebarProvider } from '@/components/ui/sidebar';
import type { AppVariant } from '@/types';

type Props = {
    children: ReactNode;
    variant?: AppVariant;
};

export function AppShell({ children, variant = 'sidebar' }: Props) {
    const isOpen = usePage().props.sidebarOpen;

    if (variant === 'header') {
        return (
            <div className="relative isolate flex min-h-screen w-full flex-col overflow-x-clip bg-[var(--tech-canvas)]">
                <TechBackground />
                <div className="relative z-10 flex min-h-screen w-full flex-col">
                    {children}
                </div>
            </div>
        );
    }

    return (
        <div className="relative isolate min-h-screen overflow-x-clip bg-[var(--tech-canvas)]">
            <TechBackground />
            <div className="relative z-10">
                <SidebarProvider defaultOpen={isOpen}>
                    {children}
                </SidebarProvider>
            </div>
        </div>
    );
}
