'use client';

import * as React from 'react';
import { usePathname } from 'next/navigation';
import { useTheme } from 'next-themes';
import { IconCheck, IconDeviceDesktop, IconMoon, IconSun } from '@tabler/icons-react';

import { useUser } from '@/components/providers/user-provider';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Separator } from '@/components/ui/separator';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { ROLE_LABELS } from '@/constants/roles';

function getSectionTitle(pathname: string): string {
  if (pathname === '/') return 'Panel General';
  if (pathname.startsWith('/users')) return 'Usuarios';
  if (pathname.startsWith('/roles')) return 'Roles y Permisos';
  if (pathname.startsWith('/courses')) return 'Cursos';
  if (pathname.startsWith('/certificate-requests')) return 'Solicitudes de Certificados';
  if (pathname.startsWith('/attendances')) return 'Asistencias';
  if (pathname.startsWith('/profile')) return 'Mi Perfil';
  return 'Plataforma';
}

function LiveClock() {
  const [now, setNow] = React.useState<Date | null>(null);

  React.useEffect(() => {
    setNow(new Date());
    const interval = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  if (!now) {
    return <span className="hidden text-xs text-muted-foreground md:inline">--:--:--</span>;
  }

  const formattedDate = new Intl.DateTimeFormat('es-PE', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    timeZone: 'America/Lima',
  })
    .format(now)
    .replace('.', '');

  const formattedTime = new Intl.DateTimeFormat('es-PE', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
    timeZone: 'America/Lima',
  }).format(now);

  return (
    <time
      dateTime={now.toISOString()}
      className="hidden items-center gap-1.5 text-xs text-muted-foreground md:inline-flex"
    >
      <span className="capitalize">{formattedDate}</span>
      <span>·</span>
      <span className="font-medium tabular-nums text-foreground">{formattedTime}</span>
    </time>
  );
}

function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const options = [
    { value: 'light', label: 'Claro', icon: IconSun },
    { value: 'dark', label: 'Oscuro', icon: IconMoon },
    { value: 'system', label: 'Sistema', icon: IconDeviceDesktop },
  ] as const;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="relative size-8 shrink-0 text-muted-foreground hover:text-foreground"
          aria-label="Cambiar tema"
          title="Cambiar tema"
        >
          <IconSun
            className="size-4 scale-100 rotate-0 transition-all dark:scale-0 dark:-rotate-90"
            stroke={1.75}
          />
          <IconMoon
            className="absolute size-4 scale-0 rotate-90 transition-all dark:scale-100 dark:rotate-0"
            stroke={1.75}
          />
          <span className="sr-only">Cambiar tema</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-36">
        {options.map(({ value, label, icon: Icon }) => {
          const isSelected = mounted && theme === value;
          return (
            <DropdownMenuItem
              key={value}
              onClick={() => setTheme(value)}
              className="flex cursor-pointer items-center justify-between text-xs"
            >
              <span className="flex items-center gap-2">
                <Icon className="size-3.5" stroke={1.75} />
                {label}
              </span>
              {isSelected && <IconCheck className="size-3.5 text-primary" stroke={2} />}
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function SiteHeader() {
  const pathname = usePathname();
  const { user } = useUser();

  const sectionTitle = getSectionTitle(pathname);
  const roleLabel =
    user?.roleName ||
    (user?.role ? ((ROLE_LABELS as Record<string, string>)[user.role] ?? user.role) : null);

  return (
    <header className="flex h-(--header-height) shrink-0 items-center gap-2 border-b bg-background transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-(--header-height)">
      <div className="flex w-full items-center gap-2 px-4 lg:px-6">
        <SidebarTrigger className="-ml-1" />
        <Separator orientation="vertical" className="mx-1 data-[orientation=vertical]:h-4" />

        <span className="truncate text-sm font-medium text-foreground">{sectionTitle}</span>

        <div className="ml-auto flex items-center gap-3">
          <LiveClock />

          {roleLabel && (
            <>
              <Separator
                orientation="vertical"
                className="hidden data-[orientation=vertical]:h-4 md:block"
              />
              <span className="max-w-[150px] truncate text-xs font-medium text-muted-foreground">
                {roleLabel}
              </span>
            </>
          )}

          <Separator orientation="vertical" className="data-[orientation=vertical]:h-4" />

          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
