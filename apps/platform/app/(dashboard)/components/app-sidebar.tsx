'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  IconBell,
  IconBook,
  IconBriefcase,
  IconClipboardCheck,
  IconFileCertificate,
  IconLayoutDashboard,
  IconList,
  IconPlus,
  IconShieldCheck,
  IconUsers,
} from '@tabler/icons-react';

import { Button } from '@/components/ui/button';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from '@/components/ui/sidebar';
import { type NavItem, NavMain } from '@/app/(dashboard)/components/nav-main';
import { NavSecondary } from '@/app/(dashboard)/components/nav-secondary';
import { NavUser } from '@/app/(dashboard)/components/nav-user';

const data: {
  user: { name: string; email: string; avatar: string };
  navMain: NavItem[];
  navSecondary: NavItem[];
} = {
  user: {
    name: 'Angel Gala',
    email: 'galafloresangelemilio@gmail.com',
    avatar: '/avatars/shadcn.jpg',
  },
  navMain: [
    {
      title: 'Dashboard',
      url: '/',
      icon: IconLayoutDashboard,
    },
    {
      title: 'Administración',
      icon: IconBriefcase,
      items: [
        {
          title: 'Usuarios',
          icon: IconUsers,
          items: [
            {
              title: 'Crear',
              url: '/users/create',
              icon: IconPlus,
            },
            {
              title: 'Lista',
              url: '/users',
              icon: IconList,
            },
          ],
        },
        {
          title: 'Roles y Permisos',
          icon: IconShieldCheck,
          items: [
            {
              title: 'Crear',
              url: '/roles/create',
              icon: IconPlus,
            },
            {
              title: 'Lista',
              url: '/roles',
              icon: IconList,
            },
          ],
        },
      ],
    },
    {
      title: 'Cursos',
      icon: IconBook,
      items: [
        {
          title: 'Crear',
          url: '/courses/create',
          icon: IconPlus,
        },
        {
          title: 'Lista',
          url: '/courses',
          icon: IconList,
        },
      ],
    },
    {
      title: 'Solicitud de Certificados',
      icon: IconFileCertificate,
      items: [
        {
          title: 'Crear',
          url: '/certificate-requests/create',
          icon: IconPlus,
        },
        {
          title: 'Lista',
          url: '/certificate-requests',
          icon: IconList,
        },
      ],
    },
    {
      title: 'Asistencias',
      icon: IconClipboardCheck,
      items: [
        {
          title: 'Registrar',
          url: '/attendances/create',
          icon: IconPlus,
        },
        {
          title: 'Lista',
          url: '/attendances',
          icon: IconList,
        },
      ],
    },
  ],
  navSecondary: [],
};

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const pathname = usePathname();
  const { isMobile, setOpenMobile } = useSidebar();

  React.useEffect(() => {
    if (isMobile) {
      setOpenMobile(false);
    }
  }, [pathname, isMobile, setOpenMobile]);

  return (
    <Sidebar collapsible="offcanvas" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem className="flex items-center justify-between gap-2">
            <SidebarMenuButton
              asChild
              aria-controls="sidebar-menu-item-1"
              className="flex-1 data-[slot=sidebar-menu-button]:p-1.5!"
            >
              <Link href="/" className="flex items-center gap-2.5">
                <img src="/logo-iciproperu.png" alt="Logo de Icipro Perú" className="h-8 w-auto" />
                <span className="truncate text-base font-semibold tracking-tight">Icipro Perú</span>
              </Link>
            </SidebarMenuButton>

            <Button
              type="button"
              size="icon"
              variant="ghost"
              className="size-8 shrink-0 text-muted-foreground hover:text-foreground"
              aria-label="Notificaciones"
              title="Notificaciones"
            >
              <IconBell size={18} stroke={1.75} />
            </Button>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        <NavMain items={data.navMain} />
        {data.navSecondary.length > 0 && (
          <NavSecondary items={data.navSecondary} className="mt-auto" />
        )}
      </SidebarContent>

      <SidebarFooter>
        <NavUser user={data.user} />
      </SidebarFooter>
    </Sidebar>
  );
}
