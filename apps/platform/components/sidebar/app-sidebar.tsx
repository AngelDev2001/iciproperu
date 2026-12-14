'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  IconBell,
  IconBook,
  IconBriefcase,
  IconCategory,
  IconClipboardCheck,
  IconFileCertificate,
  IconLayoutDashboard,
  IconList,
  IconPlus,
  IconShieldCheck,
  IconUsers,
} from '@tabler/icons-react';

import { useUser } from '@/components/providers/user-provider';
import { type NavItem, NavMain } from '@/components/sidebar/nav-main';
import { NavSecondary } from '@/components/sidebar/nav-secondary';
import { NavUser } from '@/components/sidebar/nav-user';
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
import {
  type CurrentUser,
  hasUserPermission,
  type ModuleActionMap,
  type ModuleKey,
} from '@/lib/permissions';

type NavPermission = {
  [M in ModuleKey]: {
    module: M;
    action: ModuleActionMap[M];
  };
}[ModuleKey];

interface ProtectedNavItem extends Omit<NavItem, 'items'> {
  permission?: NavPermission;
  items?: ProtectedNavItem[];
}

const navMain: ProtectedNavItem[] = [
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
            permission: { module: 'users', action: 'create' },
          },
          {
            title: 'Lista',
            url: '/users',
            icon: IconList,
            permission: { module: 'users', action: 'view' },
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
            permission: { module: 'roles', action: 'create' },
          },
          {
            title: 'Lista',
            url: '/roles',
            icon: IconList,
            permission: { module: 'roles', action: 'view' },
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
        permission: { module: 'courses', action: 'create' },
      },
      {
        title: 'Lista',
        url: '/courses',
        icon: IconList,
        permission: { module: 'courses', action: 'view' },
      },
      {
        title: 'Categorías',
        url: '/courses/categories',
        icon: IconCategory,
        permission: { module: 'courses', action: 'view' },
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
        permission: { module: 'certificates', action: 'create' },
      },
      {
        title: 'Lista',
        url: '/certificate-requests',
        icon: IconList,
        permission: { module: 'certificates', action: 'view' },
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
        permission: { module: 'attendances', action: 'create' },
      },
      {
        title: 'Lista',
        url: '/attendances',
        icon: IconList,
        permission: { module: 'attendances', action: 'view' },
      },
    ],
  },
];

const navSecondary: ProtectedNavItem[] = [];

function filterNavItems(items: ProtectedNavItem[], user: CurrentUser | null): NavItem[] {
  return items.reduce<NavItem[]>((acc, item) => {
    if (
      item.permission &&
      !hasUserPermission(user, item.permission.module, item.permission.action as never)
    ) {
      return acc;
    }

    if (item.items) {
      const visibleChildren = filterNavItems(item.items, user);
      if (visibleChildren.length === 0 && !item.url) {
        return acc;
      }

      const { permission: _permission, ...rest } = item;
      acc.push({
        ...rest,
        items: visibleChildren,
      });
      return acc;
    }

    const { permission: _permission, items: _items, ...rest } = item;
    acc.push(rest);
    return acc;
  }, []);
}

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const pathname = usePathname();
  const { isMobile, setOpenMobile } = useSidebar();
  const { user } = useUser();

  React.useEffect(() => {
    if (isMobile) {
      setOpenMobile(false);
    }
  }, [pathname, isMobile, setOpenMobile]);

  const filteredNavMain = React.useMemo(() => filterNavItems(navMain, user), [user]);
  const filteredNavSecondary = React.useMemo(() => filterNavItems(navSecondary, user), [user]);

  const currentUser = React.useMemo(
    () => ({
      name: user?.fullName ?? 'Usuario',
      email: user?.email ?? '',
      avatar: user?.avatarUrl ?? '',
    }),
    [user],
  );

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
        <NavMain items={filteredNavMain} />
        {filteredNavSecondary.length > 0 && (
          <NavSecondary items={filteredNavSecondary} className="mt-auto" />
        )}
      </SidebarContent>

      <SidebarFooter>
        <NavUser user={currentUser} />
      </SidebarFooter>
    </Sidebar>
  );
}
