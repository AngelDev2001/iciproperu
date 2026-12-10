'use client';

import * as React from 'react';
import Link from 'next/link';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
  IconBrandWhatsapp,
  IconCircleCheckFilled,
  IconCircleDashed,
  IconCircleXFilled,
  IconDotsVertical,
  IconEdit,
  IconEye,
  IconGripVertical,
  IconId,
  IconMail,
  IconMapPin,
  IconShield,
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
import { ROLE_LABELS } from '@/constants/roles';
import { STATUS_LABELS } from '@/constants/status';
import { hasUserPermission } from '@/lib/permissions';
import { cn } from '@/lib/utils';
import { UserProfileRecord } from './user-form';

export const getRoleLabel = (role?: string) => {
  if (!role) return 'Sin rol';
  return (ROLE_LABELS as Record<string, string>)[role] ?? role;
};

export const getStatusBadgeInfo = (status?: string) => {
  const key = status === 'suspend' ? 'suspended' : status || 'active';
  const entry = (STATUS_LABELS as Record<string, { label: string }>)[key];

  if (key === 'active') {
    return { label: entry?.label ?? 'Activo', state: 'active' as const };
  }
  if (key === 'suspended') {
    return { label: entry?.label ?? 'Suspendido', state: 'suspended' as const };
  }
  return { label: entry?.label ?? 'Inactivo', state: 'inactive' as const };
};

interface UserCardProps {
  user: UserProfileRecord;
  sortableId?: string;
  selected?: boolean;
  onSelectChange?: (checked: boolean) => void;
  onPreview?: (user: UserProfileRecord) => void;
  onToggleStatus?: (user: UserProfileRecord) => void;
  onDelete?: (user: UserProfileRecord) => void;
}

export function UserCard({
  user,
  sortableId,
  selected = false,
  onSelectChange,
  onPreview,
  onToggleStatus,
  onDelete,
}: UserCardProps) {
  const { user: currentUser } = useUser();
  const canEdit = hasUserPermission(currentUser, 'users', 'edit');
  const canSuspend = hasUserPermission(currentUser, 'users', 'suspend');

  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: sortableId ?? user.id ?? user.document_number ?? '',
    disabled: !sortableId,
  });

  const fullName =
    `${user.first_names || ''} ${user.paternal_surname || ''} ${user.maternal_surname || ''}`.trim() ||
    'Usuario sin nombre';

  const initials =
    `${user.first_names?.[0] || ''}${user.paternal_surname?.[0] || ''}`.toUpperCase();
  const statusInfo = getStatusBadgeInfo(user.status);
  const roleCode = user.promoter_code || user.student_code;
  const locationText = [user.district, user.region].filter(Boolean).join(', ');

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
      {/* Cabecera: Drag + Checkbox + Rol + Estado */}
      <div className="flex items-center justify-between gap-2 border-b border-border bg-muted/30 px-3.5 py-2.5">
        <div className="flex items-center gap-1.5">
          {sortableId && (
            <button
              type="button"
              {...attributes}
              {...listeners}
              className="flex size-6 cursor-grab items-center justify-center rounded text-muted-foreground hover:bg-muted hover:text-foreground active:cursor-grabbing"
              aria-label={`Reordenar a ${fullName}`}
              title="Arrastrar para reordenar"
            >
              <IconGripVertical className="size-3.5" stroke={1.75} />
            </button>
          )}

          {onSelectChange && (
            <Checkbox
              checked={selected}
              onCheckedChange={(checked) => onSelectChange(!!checked)}
              aria-label={`Seleccionar a ${fullName}`}
            />
          )}

          <Badge variant="secondary" className="ml-1 gap-1 text-[11px] font-medium">
            <IconShield className="size-3 text-primary" stroke={1.75} />
            {getRoleLabel(user.role)}
          </Badge>
        </div>

        <Badge variant="outline" className="gap-1.5 bg-background px-2 py-0.5 text-[11px]">
          {statusInfo.state === 'active' && (
            <IconCircleCheckFilled className="size-3 text-success" />
          )}
          {statusInfo.state === 'suspended' && (
            <IconCircleXFilled className="size-3 text-destructive" />
          )}
          {statusInfo.state === 'inactive' && (
            <IconCircleDashed className="size-3 text-muted-foreground" stroke={2} />
          )}
          {statusInfo.label}
        </Badge>
      </div>

      {/* Identidad del Usuario */}
      <CardHeader className="space-y-2 p-4 pb-2.5">
        <div className="flex items-start justify-between gap-2">
          <div className="flex min-w-0 flex-1 items-center gap-2.5">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-full border border-border bg-secondary text-xs font-semibold text-secondary-foreground">
              {initials || 'U'}
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => onPreview?.(user)}
                  className="line-clamp-1 text-left text-sm font-semibold text-foreground transition-colors hover:text-primary"
                >
                  {fullName}
                </button>
                <CopyButton value={fullName} />
              </div>

              <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px] text-muted-foreground">
                {user.document_number && (
                  <span className="inline-flex items-center rounded border border-border/60 bg-muted/40 px-1.5 py-0.5">
                    <IconId className="mr-1 size-3 shrink-0" stroke={1.75} />
                    <span className="mr-1 font-semibold uppercase">
                      {user.document_type || 'DNI'}:
                    </span>
                    <span className="tabular-nums">{user.document_number}</span>
                    <CopyButton value={user.document_number} />
                  </span>
                )}

                {roleCode && (
                  <Badge
                    variant="outline"
                    className="px-1.5 py-0 text-[10px] font-semibold tabular-nums"
                  >
                    {roleCode}
                  </Badge>
                )}
              </div>
            </div>
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="-mr-1.5 -mt-1 size-8 shrink-0 text-muted-foreground hover:text-foreground"
                aria-label="Opciones del usuario"
              >
                <IconDotsVertical className="size-4" stroke={1.75} />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-44">
              <DropdownMenuItem onClick={() => onPreview?.(user)}>
                <IconEye className="mr-2 size-4" stroke={1.75} />
                Vista rápida
              </DropdownMenuItem>
              {canEdit && user.id && (
                <DropdownMenuItem asChild>
                  <Link href={`/users/${user.id}/edit`}>
                    <IconEdit className="mr-2 size-4" stroke={1.75} />
                    Editar
                  </Link>
                </DropdownMenuItem>
              )}
              {canSuspend && onToggleStatus && (
                <DropdownMenuItem onClick={() => onToggleStatus(user)}>
                  {statusInfo.state === 'active' ? (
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
              {canSuspend && onDelete && (
                <>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    className="text-destructive focus:text-destructive"
                    onClick={() => onDelete(user)}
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

      {/* Contacto */}
      <CardContent className="flex-1 space-y-1.5 px-4 pt-0 pb-3.5 text-xs text-muted-foreground">
        {user.email && (
          <div className="flex items-center">
            <IconMail className="mr-1.5 size-3.5 shrink-0" stroke={1.75} />
            <span className="truncate">{user.email}</span>
            <CopyButton value={user.email} />
          </div>
        )}

        {user.phone && (
          <div className="flex items-center font-medium text-success">
            <IconBrandWhatsapp className="mr-1.5 size-3.5 shrink-0" stroke={1.75} />
            <span className="tabular-nums">
              {user.country_code || '+51'} {user.phone}
            </span>
            <CopyButton value={user.phone} />
          </div>
        )}

        {user.role === 'teacher' && user.academic_specialty && (
          <p className="pt-1 text-[11px] text-foreground/80">
            <span className="font-medium">Especialidad:</span> {user.academic_specialty}
          </p>
        )}
      </CardContent>

      {/* Pie con ubicación */}
      <CardFooter className="flex items-center justify-between gap-2 border-t border-border bg-muted/20 px-4 py-2 text-[11px] text-muted-foreground">
        <span className="inline-flex min-w-0 items-center gap-1 truncate">
          <IconMapPin className="size-3.5 shrink-0" stroke={1.75} />
          <span className="truncate">{locationText || 'Ubicación no registrada'}</span>
        </span>

        <button
          type="button"
          onClick={() => onPreview?.(user)}
          className="shrink-0 font-medium text-primary hover:underline"
        >
          Ver ficha
        </button>
      </CardFooter>
    </Card>
  );
}
