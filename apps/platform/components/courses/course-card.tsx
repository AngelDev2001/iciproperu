'use client';

import * as React from 'react';
import Link from 'next/link';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
  IconArrowsSplit,
  IconBook2,
  IconCircleCheckFilled,
  IconCircleDashed,
  IconDeviceLaptop,
  IconDotsVertical,
  IconEdit,
  IconEye,
  IconGripVertical,
  IconMapPin,
  IconPhotoOff,
  IconTrash,
} from '@tabler/icons-react';

import { useUser } from '@/components/providers/user-provider';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { hasUserPermission } from '@/lib/permissions';
import { Course } from '@/lib/validations/course';
import { cn } from '@/lib/utils';

export type CourseWithStatus = Omit<Course, 'is_deleted'> & {
  is_deleted?: boolean;
  status?: string | null;
};

export const MODALITY_CONFIG: Record<
  Course['modality'],
  { label: string; icon: React.ComponentType<{ className?: string; stroke?: number }> }
> = {
  online: { label: 'Virtual', icon: IconDeviceLaptop },
  in_person: { label: 'Presencial', icon: IconMapPin },
  hybrid: { label: 'Híbrido', icon: IconArrowsSplit },
};

export const STATUS_CONFIG: Record<string, { label: string; isActive: boolean }> = {
  active: { label: 'Activo', isActive: true },
  published: { label: 'Publicado', isActive: true },
  inactive: { label: 'Inactivo', isActive: false },
  draft: { label: 'Borrador', isActive: false },
};

interface CourseCardProps {
  course: CourseWithStatus;
  sortableId?: string;
  selected?: boolean;
  onSelectChange?: (checked: boolean) => void;
  onPreview?: (course: CourseWithStatus) => void;
  onToggleStatus?: (course: CourseWithStatus) => void;
  onDelete?: (course: CourseWithStatus) => void;
}

export function CourseCard({
  course,
  sortableId,
  selected = false,
  onSelectChange,
  onPreview,
  onToggleStatus,
  onDelete,
}: CourseCardProps) {
  const { user: currentUser } = useUser();
  const canEdit = hasUserPermission(currentUser, 'courses', 'edit');
  const canDelete = hasUserPermission(currentUser, 'courses', 'delete');

  const [imgError, setImgError] = React.useState(false);

  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: sortableId ?? course.id ?? course.course_code ?? course.title,
    disabled: !sortableId,
  });

  const modality = MODALITY_CONFIG[course.modality] ?? MODALITY_CONFIG.online;
  const ModalityIcon = modality.icon;
  const modulesCount = course.modules?.length ?? 0;
  const imageSrc =
    typeof course.image_url === 'string' && course.image_url.trim().length > 0 && !imgError
      ? course.image_url
      : null;

  React.useEffect(() => {
    setImgError(false);
  }, [course.image_url]);

  const statusKey = (course.status ?? 'active').toLowerCase();
  const statusInfo = STATUS_CONFIG[statusKey] ?? {
    label: course.status || 'Activo',
    isActive: true,
  };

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
      {/* Portada 16:9 */}
      <div className="relative aspect-video w-full overflow-hidden border-b border-border bg-muted">
        {imageSrc ? (
          <img
            src={imageSrc}
            alt={course.title}
            onError={() => setImgError(true)}
            className="size-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex size-full flex-col items-center justify-center gap-1.5 bg-secondary/50 text-muted-foreground">
            <IconPhotoOff className="size-6" stroke={1.5} />
            <span className="text-[11px] font-medium">Sin portada</span>
          </div>
        )}

        {/* Controles superiores izquierdos: Drag Handle + Checkbox */}
        <div
          className={cn(
            'absolute top-2.5 left-2.5 z-10 flex items-center gap-1 rounded-md border border-border/70 bg-background/90 p-1 shadow-xs backdrop-blur-xs transition-opacity',
            selected || isDragging
              ? 'opacity-100'
              : 'opacity-100 sm:opacity-0 sm:group-hover:opacity-100',
          )}
        >
          {sortableId && (
            <button
              type="button"
              {...attributes}
              {...listeners}
              className="flex size-5 cursor-grab items-center justify-center rounded text-muted-foreground hover:bg-muted hover:text-foreground active:cursor-grabbing"
              aria-label={`Reordenar ${course.title}`}
              title="Arrastrar para reordenar"
            >
              <IconGripVertical className="size-3.5" stroke={1.75} />
            </button>
          )}

          {onSelectChange && (
            <div className="flex size-5 items-center justify-center">
              <Checkbox
                checked={selected}
                onCheckedChange={(checked) => onSelectChange(!!checked)}
                aria-label={`Seleccionar ${course.title}`}
              />
            </div>
          )}
        </div>

        {/* Código del curso */}
        <Badge
          variant="secondary"
          className="absolute top-2.5 right-2.5 border border-border/80 bg-background/90 font-mono text-[11px] font-semibold text-foreground shadow-xs backdrop-blur-xs"
        >
          {course.course_code}
        </Badge>
      </div>

      {/* Contenido */}
      <CardHeader className="space-y-1.5 p-4 pb-2">
        <div className="flex items-start justify-between gap-2">
          <button
            type="button"
            onClick={() => onPreview?.(course)}
            className="line-clamp-2 text-left text-sm font-semibold leading-snug text-foreground transition-colors hover:text-primary sm:text-base"
          >
            {course.title}
          </button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="-mr-1.5 -mt-1 size-8 shrink-0 text-muted-foreground hover:text-foreground"
                aria-label="Opciones del curso"
              >
                <IconDotsVertical className="size-4" stroke={1.75} />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-44">
              <DropdownMenuItem onClick={() => onPreview?.(course)}>
                <IconEye className="mr-2 size-4" stroke={1.75} />
                Vista rápida
              </DropdownMenuItem>
              {canEdit && (
                <>
                  {course.id && (
                    <DropdownMenuItem asChild>
                      <Link href={`/courses/${course.id}/edit`}>
                        <IconEdit className="mr-2 size-4" stroke={1.75} />
                        Editar
                      </Link>
                    </DropdownMenuItem>
                  )}
                  {onToggleStatus && (
                    <DropdownMenuItem onClick={() => onToggleStatus(course)}>
                      {statusInfo.isActive ? (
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
                    onClick={() => onDelete(course)}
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

      <CardContent className="flex-1 px-4 pt-0 pb-4">
        <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground sm:text-sm">
          {course.description?.trim() || 'Sin descripción registrada para este programa.'}
        </p>
      </CardContent>

      {/* Pie de tarjeta */}
      <CardFooter className="flex flex-wrap items-center justify-between gap-2 border-t border-border bg-muted/25 px-4 py-2.5">
        <div className="flex items-center gap-1.5">
          <Badge
            variant="outline"
            className="gap-1.5 bg-background px-2 py-0.5 text-xs font-medium"
          >
            <ModalityIcon className="size-3.5 text-primary" stroke={1.75} />
            {modality.label}
          </Badge>

          <Badge
            variant="outline"
            className="gap-1.5 bg-background px-2 py-0.5 text-xs font-medium"
          >
            {statusInfo.isActive ? (
              <IconCircleCheckFilled className="size-3.5 text-success" />
            ) : (
              <IconCircleDashed className="size-3.5 text-muted-foreground" stroke={1.75} />
            )}
            {statusInfo.label}
          </Badge>
        </div>

        <div className="flex items-center gap-1 text-xs font-medium text-muted-foreground">
          <IconBook2 className="size-3.5 shrink-0" stroke={1.75} />
          <span>
            {modulesCount} {modulesCount === 1 ? 'módulo' : 'módulos'}
          </span>
        </div>
      </CardFooter>
    </Card>
  );
}
