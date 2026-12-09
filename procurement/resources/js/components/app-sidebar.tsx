import { Link } from '@inertiajs/react';
import {
    LayoutDashboard,
    Building2,
    ReceiptText,
    ShieldAlert,
    FileDown,
} from 'lucide-react';
import AppLogo from '@/components/app-logo';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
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
import { index as transactions } from '@/routes/procurement-transactions';
import { index as suppliers } from '@/routes/suppliers';
import { index as anomalies } from '@/routes/anomalies';
import { download as anomalyReport } from '@/routes/reports/anomalies';
import type { NavItem } from '@/types';

const mainNavItems: NavItem[] = [
    {
        title: 'Dashboard',
        href: dashboard(),
        icon: LayoutDashboard,
    },
    {
        title: 'Transactions',
        href: transactions(),
        icon: ReceiptText,
    },
    {
        title: 'Suppliers',
        href: suppliers(),
        icon: Building2,
    },
    {
        title: 'Anomalies',
        href: anomalies(),
        icon: ShieldAlert,
    },
    {
        title: 'Anomaly Report',
        href: anomalyReport(),
        icon: FileDown,
        download: true,
    },
];

export function AppSidebar() {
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
                <NavMain items={mainNavItems} />
            </SidebarContent>

            <SidebarFooter>
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
