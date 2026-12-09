import { Link, usePage } from '@inertiajs/react';
import {
    BookOpen,
    Shield,
    ShieldCheck,
    LayoutGrid,
    Bookmark,
    MessagesSquare,
    Users,
} from 'lucide-react';
import AppLogo from '@/components/app-logo';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import { saved } from '@/routes/library';
import { index as peers } from '@/routes/peers';
import { index as resources } from '@/routes/resources';
import { index as threads } from '@/routes/threads';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import { dashboard } from '@/routes';
import type { NavItem } from '@/types';

const mainNavItems: NavItem[] = [
    {
        title: 'Dashboard',
        href: dashboard(),
        icon: LayoutGrid,
    },
    { title: 'Library', href: resources(), icon: BookOpen },
    { title: 'Saved library', href: saved(), icon: Bookmark },
    { title: 'Threads', href: threads(), icon: MessagesSquare },
    { title: 'Peers', href: peers(), icon: Users },
];

export function AppSidebar() {
    const { auth } = usePage().props;
    const elevatedNavItems: NavItem[] = auth.user?.role === 'admin'
        ? [{ title: 'Admin Board', href: '/admin/users', icon: Shield }]
        : auth.user?.role === 'super_admin'
          ? [{ title: 'Admin Board', href: '/super-admin', icon: ShieldCheck }]
          : [];

    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href={dashboard()} prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                <NavMain items={[...mainNavItems, ...elevatedNavItems]} />
            </SidebarContent>

            <SidebarFooter>
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
