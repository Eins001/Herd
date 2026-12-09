import type { Auth } from '@/types/auth';

declare module 'react' {
    interface InputHTMLAttributes<T> {
        passwordrules?: string;
    }
}

declare module '@inertiajs/core' {
    export interface InertiaConfig {
        sharedPageProps: {
            name: string;
            auth: Auth;
            notifications: Array<{
                id: string;
                title: string;
                body: string;
                url: string;
                createdAt: string | null;
                readAt: string | null;
            }>;
            unreadNotificationCount: number;
            appSettings: {
                announcement: string | null;
            };
            sidebarOpen: boolean;
            [key: string]: unknown;
        };
    }
}
