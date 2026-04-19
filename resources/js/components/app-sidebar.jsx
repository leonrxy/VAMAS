import { Link, usePage } from '@inertiajs/react';
import { LayoutGrid, Users, Video, ShieldCheck, Film, FileText } from 'lucide-react';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import { Sidebar, SidebarContent, SidebarFooter, SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem, } from '@/components/ui/sidebar';
import AppLogo from './app-logo';

const adminNavItems = [
    {
        title: 'Dashboard',
        href: '/dashboard',
        icon: LayoutGrid,
    },
    {
        title: 'Kelola Customer',
        href: '/admin/customers',
        icon: Users,
    },
    {
        title: 'Kelola Video',
        href: '/admin/videos',
        icon: Video,
    },
    {
        title: 'Permintaan Akses',
        href: '/admin/access-requests',
        icon: ShieldCheck,
    },
];

const customerNavItems = [
    {
        title: 'Dashboard',
        href: '/dashboard',
        icon: LayoutGrid,
    },
    {
        title: 'Katalog Video',
        href: '/customer/videos',
        icon: Film,
    },
    {
        title: 'Permintaan Saya',
        href: '/customer/my-requests',
        icon: FileText,
    },
];

export function AppSidebar() {
    const { auth } = usePage().props;
    const isAdmin = auth?.user?.role === 'admin';
    const mainNavItems = isAdmin ? adminNavItems : customerNavItems;

    return (<Sidebar collapsible="icon" variant="inset">
        <SidebarHeader>
            <SidebarMenu>
                <SidebarMenuItem>
                    <SidebarMenuButton size="lg" asChild>
                        <Link href="/dashboard" prefetch>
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
    </Sidebar>);
}
