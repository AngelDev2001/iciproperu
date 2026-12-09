'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  IconArrowRight,
  IconBook2,
  IconCertificate,
  IconClipboardCheck,
  IconPlus,
  IconTrendingDown,
  IconTrendingUp,
  IconUsers,
} from '@tabler/icons-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { cn } from '@/lib/utils';

export interface DashboardMetrics {
  users: {
    total: number;
    active: number;
    newThisMonth: number;
  };
  courses: {
    total: number;
    active: number;
    virtualCount: number;
  };
  certificates: {
    total: number;
    pending: number;
    approved: number;
  };
  attendance: {
    rate: number;
    todayPresent: number;
    todayExpected: number;
    trend: number;
  };
}

interface StatCardItem {
  id: string;
  title: string;
  value: string | number;
  icon: React.ComponentType<{ className?: string; stroke?: number }>;
  badge: React.ReactNode;
  highlight: string;
  subtitle: string;
  createHref: string;
  createLabel: string;
  listHref: string;
  styles: {
    card: string;
    iconBox: string;
    badge: string;
  };
}

export function SectionCards({ metrics }: { metrics: DashboardMetrics }) {
  const approvalRate =
    metrics.certificates.total > 0
      ? Math.round((metrics.certificates.approved / metrics.certificates.total) * 100)
      : 0;

  const cards: StatCardItem[] = [
    {
      id: 'users',
      title: 'Usuarios Registrados',
      value: metrics.users.total,
      icon: IconUsers,
      badge: (
        <>
          <IconTrendingUp className="size-3.5" stroke={2} />+{metrics.users.newThisMonth} este mes
        </>
      ),
      highlight: `${metrics.users.active} cuentas activas en plataforma`,
      subtitle: 'Alumnos, docentes, promotores y staff',
      createHref: '/users/create',
      createLabel: 'Crear',
      listHref: '/users',
      styles: {
        card: 'border-primary/30 bg-gradient-to-b from-primary/[0.04] to-card hover:border-primary/60',
        iconBox: 'border-primary/20 bg-primary/10 text-primary',
        badge: 'border-primary/25 bg-primary/10 text-primary',
      },
    },
    {
      id: 'courses',
      title: 'Catálogo de Cursos',
      value: metrics.courses.active,
      icon: IconBook2,
      badge: <>{metrics.courses.total} totales</>,
      highlight: `${metrics.courses.virtualCount} programas en modalidad virtual`,
      subtitle: 'Programas académicos habilitados',
      createHref: '/courses/create',
      createLabel: 'Crear',
      listHref: '/courses',
      styles: {
        card: 'border-info/35 bg-gradient-to-b from-info/[0.05] to-card hover:border-info/65',
        iconBox: 'border-info/25 bg-info/10 text-info',
        badge: 'border-info/30 bg-info/10 text-info',
      },
    },
    {
      id: 'certificates',
      title: 'Solicitudes de Certificados',
      value: metrics.certificates.total,
      icon: IconCertificate,
      badge: (
        <>
          <IconTrendingUp className="size-3.5" stroke={2} />
          {approvalRate}% aprobados
        </>
      ),
      highlight: `${metrics.certificates.pending} ${
        metrics.certificates.pending === 1 ? 'solicitud pendiente' : 'solicitudes pendientes'
      }`,
      subtitle: `${metrics.certificates.approved} certificados emitidos con código`,
      createHref: '/certificate-requests/create',
      createLabel: 'Solicitar',
      listHref: '/certificate-requests',
      styles: {
        card: 'border-warning/45 bg-gradient-to-b from-warning/[0.07] to-card hover:border-warning/75',
        iconBox: 'border-warning/30 bg-warning/15 text-warning-foreground dark:text-warning',
        badge: 'border-warning/35 bg-warning/15 text-warning-foreground dark:text-warning',
      },
    },
    {
      id: 'attendance',
      title: 'Asistencia Académica',
      value: `${metrics.attendance.rate}%`,
      icon: IconClipboardCheck,
      badge: (
        <>
          {metrics.attendance.trend >= 0 ? (
            <IconTrendingUp className="size-3.5" stroke={2} />
          ) : (
            <IconTrendingDown className="size-3.5" stroke={2} />
          )}
          {metrics.attendance.trend >= 0
            ? `+${metrics.attendance.trend}%`
            : `${metrics.attendance.trend}%`}
        </>
      ),
      highlight: `${metrics.attendance.todayPresent} de ${metrics.attendance.todayExpected} asistentes hoy`,
      subtitle: 'Promedio de sesiones en vivo y presenciales',
      createHref: '/attendances/create',
      createLabel: 'Registrar',
      listHref: '/attendances',
      styles: {
        card: 'border-success/35 bg-gradient-to-b from-success/[0.05] to-card hover:border-success/65',
        iconBox: 'border-success/25 bg-success/10 text-success',
        badge: 'border-success/30 bg-success/10 text-success',
      },
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((item) => {
        const Icon = item.icon;

        return (
          <Card
            key={item.id}
            className={cn(
              '@container/card flex flex-col justify-between shadow-xs transition-colors p-0 pt-3',
              item.styles.card,
            )}
          >
            <CardHeader className="space-y-3 pb-3">
              {/* Fila superior: Icono destacado + Badge */}
              <div className="flex items-center justify-between gap-2">
                <div
                  className={cn(
                    'flex size-10 shrink-0 items-center justify-center rounded-xl border',
                    item.styles.iconBox,
                  )}
                >
                  <Icon className="size-5" stroke={1.85} />
                </div>

                <Badge
                  variant="outline"
                  className={cn(
                    'gap-1 px-2 py-0.5 text-xs font-medium tabular-nums',
                    item.styles.badge,
                  )}
                >
                  {item.badge}
                </Badge>
              </div>

              {/* Título y Métrica */}
              <div className="space-y-1">
                <CardDescription className="text-xs font-medium text-muted-foreground sm:text-sm">
                  {item.title}
                </CardDescription>
                <CardTitle className="text-2xl font-bold tracking-tight tabular-nums @[250px]/card:text-3xl">
                  {item.value}
                </CardTitle>
              </div>
            </CardHeader>

            <CardContent className="pb-4">
              <div className="space-y-0.5 text-xs sm:text-sm">
                <p className="line-clamp-1 font-medium text-foreground">{item.highlight}</p>
                <p className="line-clamp-1 text-xs text-muted-foreground">{item.subtitle}</p>
              </div>
            </CardContent>

            {/* Acciones rápidas: Crear + Ver lista */}
            <CardFooter className="grid grid-cols-2 gap-2 border-t border-border/60 bg-muted/20 px-4 py-3">
              <Button asChild size="sm" className="h-8 w-full gap-1.5 text-xs">
                <Link href={item.createHref}>
                  <IconPlus className="size-3.5" stroke={2.2} />
                  <span>{item.createLabel}</span>
                </Link>
              </Button>

              <Button
                asChild
                variant="outline"
                size="sm"
                className="h-8 w-full gap-1.5 bg-background text-xs"
              >
                <Link href={item.listHref}>
                  <span>Ver lista</span>
                  <IconArrowRight className="size-3.5" stroke={2} />
                </Link>
              </Button>
            </CardFooter>
          </Card>
        );
      })}
    </div>
  );
}
