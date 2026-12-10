'use client';

import * as React from 'react';
import Link from 'next/link';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import dayjs from 'dayjs';
import {
  IconCalendar,
  IconCircleCheckFilled,
  IconCircleDashed,
  IconDotsVertical,
  IconEdit,
  IconEye,
  IconGripVertical,
  IconKey,
  IconShieldCheck,
  IconTrash,
} from '@tabler/icons-react';

import { useUser } from '@/components/providers/user-provider';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { CopyButton } from '@/components/ui/CopyButton';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { hasUserPermission } from '@/lib/permissions';
import { cn } from '@/lib/utils';
import { PERMISSION_MODULES, RoleFormValues } from '@/lib/validations/role';

export type RoleRecord = RoleFormValues & {
  id: string;
  slug?: string;
  created_at?: string;
};

export const TOTAL_SYSTEM_PERMISSIONS = PERMISSION_MODULES.reduce(
  (acc, mod) => acc + mod.options.length,
  0,
);

export function getRolePermissionStats(permissions?: Record<string, string[]>) {
  const safePerms = permissions ?? {};
  const activeModules = PERMISSION_MODULES.filter(
    (mod) => Array.isArray(safePerms[mod.key]) && safePerms[mod.key].length > 0,
  );
  const activeCount = activeModules.reduce(
    (acc, mod) => acc + (safePerms[mod.key]?.length ?? 0),
    0,
  );

  return {
    activeCount,
    totalCount: TOTAL_SYSTEM_PERMISSIONS,
    activeModules,
    percentage:
      TOTAL_SYSTEM_PERMISSIONS > 0 ? Math.round((activeCount / TOTAL_SYSTEM_PERMISSIONS) * 100) : 0,
  };
}

interface RoleCardProps {
  role: RoleRecord;
  sortableId?: string;
  selected?: boolean;
  onSelectChange?: (checked: boolean) => void;
  onPreview?: (role: RoleRecord) => void;
  onToggleStatus?: (role: RoleRecord) => void;
  onDelete?: (role: RoleRecord) => void;
}

export function RoleCard({
  role,
  sortableId,
  selected = false,
  onSelectChange,
  onPreview,
  onToggleStatus,
  onDelete,
}: RoleCardProps) {
  const { user: currentUser } = useUser();
  const canEdit = hasUserPermission(currentUser, 'roles', 'edit');
  const canDelete = hasUserPermission(currentUser, 'roles', 'delete');

  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: sortableId ?? role.id,
    disabled: !sortableId,
  });

  const isActive = role.status === 'active';
  const stats = getRolePermissionStats(role.permissions);

  return (
    <Card
      ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
      }}
      className={cn(
        'group relative flex flex-col overflow-hidden border-border bg-card p-0 transition-colors hover:border-primary/40',
        selected && 'border-primary ring-1 ring-primary/30',
        isDragging && 'z-20 scale-[1.01] border-primary/60 opacity-85 shadow-lg',
      )}
    >
      {/* Cabecera: Drag + Checkbox + Slug + Estado */}
      <div className="flex items-center justify-between gap-2 border-b border-border bg-muted/30 px-3.5 py-2.5">
        <div className="flex min-w-0 items-center gap-1.5">
          {sortableId && (
            <button
              type="button"
              {...attributes}
              {...listeners}
              className="flex size-6 shrink-0 cursor-grab items-center justify-center rounded text-muted-foreground hover:bg-muted hover:text-foreground active:cursor-grabbing"
              aria-label={`Reordenar rol ${role.name}`}
              title="Arrastrar para reordenar"
            >
              <IconGripVertical className="size-3.5" stroke={1.75} />
            </button>
          )}

          {onSelectChange && (
            <Checkbox
              checked={selected}
              onCheckedChange={(checked) => onSelectChange(!!checked)}
              aria-label={`Seleccionar rol ${role.name}`}
            />
          )}

          {role.slug && (
            <div className="ml-1 flex min-w-0 items-center">
              <Badge variant="secondary" className="truncate text-[11px] font-medium">
                {role.slug}
              </Badge>
              <CopyButton value={role.slug} />
            </div>
          )}
        </div>

        <Badge variant="outline" className="shrink-0 gap-1.5 bg-background px-2 py-0.5 text-[11px]">
          {isActive ? (
            <IconCircleCheckFilled className="size-3 text-success" />
          ) : (
            <IconCircleDashed className="size-3 text-muted-foreground" stroke={2} />
          )}
          {isActive ? 'Activo' : 'Inactivo'}
        </Badge>
      </div>

      {/* Nombre y Descripción */}
      <CardHeader className="space-y-1.5 p-4 pb-2.5">
        <div className="flex items-start justify-between gap-2">
          <div className="flex min-w-0 flex-1 items-start gap-2.5">
            <div className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg border border-primary/20 bg-primary/10 text-primary">
              <IconShieldCheck className="size-5" stroke={1.85} />
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => onPreview?.(role)}
                  className="line-clamp-1 text-left text-sm font-semibold text-foreground transition-colors hover:text-primary sm:text-base"
                >
                  {role.name}
                </button>
                <CopyButton value={role.name} />
              </div>

              <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                {role.description}
              </p>
            </div>
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="-mr-1.5 -mt-1 size-8 shrink-0 text-muted-foreground hover:text-foreground"
                aria-label="Opciones del rol"
              >
                <IconDotsVertical className="size-4" stroke={1.75} />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-44">
              <DropdownMenuItem onClick={() => onPreview?.(role)}>
                <IconEye className="mr-2 size-4" stroke={1.75} />
                Ver permisos
              </DropdownMenuItem>
              {canEdit && (
                <>
                  <DropdownMenuItem asChild>
                    <Link href={`/roles/${role.id}/edit`}>
                      <IconEdit className="mr-2 size-4" stroke={1.75} />
                      Editar
                    </Link>
                  </DropdownMenuItem>
                  {onToggleStatus && (
                    <DropdownMenuItem onClick={() => onToggleStatus(role)}>
                      {isActive ? (
                        <>
                          <IconCircleDashed className="mr-2 size-4" stroke={1.75} />
                          Desactivar
                        </>
                      ) : (
                        <>
                          <IconCircleCheckFilled className="mr-2 size-4 text-success" />
                          Activar
                        </>
                      )}
                    </DropdownMenuItem>
                  )}
                </>
              )}
              {canDelete && onDelete && (
                <>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    className="text-destructive focus:text-destructive"
                    onClick={() => onDelete(role)}
                  >
                    <IconTrash className="mr-2 size-4" stroke={1.75} />
                    Eliminar
                  </DropdownMenuItem>
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </CardHeader>

      {/* Cobertura de Permisos */}
      <CardContent className="flex-1 space-y-3 px-4 pt-0 pb-3.5">
        <div className="space-y-1.5 rounded-lg border border-border/70 bg-muted/25 p-2.5">
          <div className="flex items-center justify-between text-xs">
            <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
              <IconKey className="size-3.5 text-primary" stroke={1.75} />
              {stats.activeCount} de {stats.totalCount} permisos
            </span>
            <span className="font-semibold tabular-nums text-muted-foreground">
              {stats.percentage}%
            </span>
          </div>

          <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-primary transition-all"
              style={{ width: `${stats.percentage}%` }}
            />
          </div>
        </div>

        {/* Módulos habilitados */}
        <div className="flex flex-wrap gap-1.5">
          {stats.activeModules.length > 0 ? (
            stats.activeModules.slice(0, 3).map((mod) => (
              <Badge
                key={mod.key}
                variant="secondary"
                className="px-2 py-0.5 text-[11px] font-normal"
              >
                {mod.title} ({role.permissions?.[mod.key]?.length ?? 0})
              </Badge>
            ))
          ) : (
            <span className="text-[11px] text-muted-foreground">Sin módulos asignados</span>
          )}
          {stats.activeModules.length > 3 && (
            <Badge variant="outline" className="px-2 py-0.5 text-[11px] tabular-nums">
              +{stats.activeModules.length - 3} más
            </Badge>
          )}
        </div>
      </CardContent>

      {/* Pie */}
      <CardFooter className="flex items-center justify-between border-t border-border bg-muted/20 px-4 py-2 text-[11px] text-muted-foreground">
        <span className="inline-flex items-center gap-1.5 tabular-nums">
          <IconCalendar className="size-3.5" stroke={1.75} />
          {role.created_at ? dayjs(role.created_at).format('DD/MM/YYYY') : 'Sin fecha'}
        </span>

        <button
          type="button"
          onClick={() => onPreview?.(role)}
          className="font-medium text-primary hover:underline"
        >
          Ver matriz
        </button>
      </CardFooter>
    </Card>
  );
}
