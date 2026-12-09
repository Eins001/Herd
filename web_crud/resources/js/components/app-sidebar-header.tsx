import { Form, usePage, usePoll } from '@inertiajs/react';
import { Bell } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuLabel,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Breadcrumbs } from '@/components/breadcrumbs';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { read } from '@/routes/notifications';
import type { BreadcrumbItem as BreadcrumbItemType } from '@/types';

export function AppSidebarHeader({
    breadcrumbs = [],
}: {
    breadcrumbs?: BreadcrumbItemType[];
}) {
    const { notifications = [], appSettings, unreadNotificationCount } = usePage().props;

    usePoll(
        8000,
        { only: ['notifications', 'unreadNotificationCount'] },
        { mode: 'rest' },
    );

    return (
        <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center gap-2 border-b border-sidebar-border/50 bg-background/90 px-6 shadow-sm backdrop-blur-md transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12 md:px-4">
            <div className="flex items-center gap-2">
                <SidebarTrigger className="-ml-1" />
                <Breadcrumbs breadcrumbs={breadcrumbs} />
            </div>
            <div className="ml-auto flex items-center gap-3">
                {appSettings.announcement && (
                    <p className="hidden max-w-lg truncate text-sm text-muted-foreground md:block">
                        {appSettings.announcement}
                    </p>
                )}
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" aria-label="Notifications" className="relative">
                            <Bell className="size-5" />
                            {unreadNotificationCount > 0 && (
                                <span className="absolute -top-1 -right-1 flex size-4 items-center justify-center rounded-full bg-blue-600 text-[10px] text-white">
                                    {unreadNotificationCount}
                                </span>
                            )}
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-80">
                        <DropdownMenuLabel>Notifications</DropdownMenuLabel>
                        <div className="max-h-80 overflow-y-auto">
                            {notifications.length === 0 ? (
                                <p className="px-2 py-6 text-center text-sm text-muted-foreground">
                                    You’re all caught up.
                                </p>
                            ) : notifications.map((notification) => (
                                <Form
                                    key={notification.id}
                                    {...read.form(notification.id)}
                                >
                                    <button
                                        type="submit"
                                        className="w-full rounded-sm px-2 py-3 text-left transition hover:bg-accent"
                                    >
                                        <span className="flex items-start gap-2">
                                            {!notification.readAt && <span className="mt-1.5 size-2 shrink-0 rounded-full bg-blue-600" />}
                                            <span className="min-w-0">
                                                <span className="block text-sm font-medium">{notification.title}</span>
                                                <span className="mt-1 block text-xs text-muted-foreground">{notification.body}</span>
                                                <span className="mt-1 block text-xs text-muted-foreground">{notification.createdAt}</span>
                                            </span>
                                        </span>
                                    </button>
                                </Form>
                            ))}
                        </div>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>
        </header>
    );
}
