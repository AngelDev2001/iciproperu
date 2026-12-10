'use client';

import * as React from 'react';
import Link from 'next/link';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import dayjs from 'dayjs';
import {
  IconBook2,
  IconBrandWhatsapp,
  IconCalendar,
  IconCheck,
  IconClock,
  IconDotsVertical,
  IconEdit,
  IconEye,
  IconFileTypePdf,
  IconGripVertical,
  IconId,
  IconMail,
  IconSend,
  IconTrash,
  IconX,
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
import {
  CERTIFICATE_STATUS_LABELS,
  CertificateStatus,
} from '@/constants/certificate-requests-status';
import { hasUserPermission } from '@/lib/permissions';
import { type Certificate } from '@/lib/validations/certificate';
import { cn } from '@/lib/utils';

export type CertificateRecord = Certificate & {
  created_at?: string;
};

interface CertificateRequestCardProps {
  certificate: CertificateRecord;
  sortableId?: string;
  selected?: boolean;
  onSelectChange?: (checked: boolean) => void;
  onPreview?: (certificate: CertificateRecord) => void;
  onApprove?: (certificate: CertificateRecord) => void;
  onReject?: (certificate: CertificateRecord) => void;
  onDelete?: (certificate: CertificateRecord) => void;
  onSendEmail?: (certificate: CertificateRecord) => void;
}

export function CertificateRequestCard({
  certificate,
  sortableId,
  selected = false,
  onSelectChange,
  onPreview,
  onApprove,
  onReject,
  onDelete,
  onSendEmail,
}: CertificateRequestCardProps) {
  const { user: currentUser } = useUser();
  const canCreate = hasUserPermission(currentUser, 'certificates', 'create');
  const canApprove = hasUserPermission(currentUser, 'certificates', 'approve');
  const canDelete = hasUserPermission(currentUser, 'certificates', 'delete');

  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: sortableId ?? certificate.id ?? certificate.document_number,
    disabled: !sortableId,
  });

  const fullName =
    `${certificate.first_names} ${certificate.paternal_surname} ${certificate.maternal_surname || ''}`.trim();

  const status = (certificate.status || 'pending') as CertificateStatus;
  const statusConfig = CERTIFICATE_STATUS_LABELS[status] || CERTIFICATE_STATUS_LABELS.pending;
  const StatusIcon = statusConfig.icon;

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
      {/* Cabecera superior: Drag + Checkbox + Código + Estado */}
      <div className="flex items-center justify-between gap-2 border-b border-border bg-muted/30 px-3.5 py-2.5">
        <div className="flex items-center gap-1.5">
          {sortableId && (
            <button
              type="button"
              {...attributes}
              {...listeners}
              className="flex size-6 cursor-grab items-center justify-center rounded text-muted-foreground hover:bg-muted hover:text-foreground active:cursor-grabbing"
              aria-label={`Reordenar solicitud de ${fullName}`}
              title="Arrastrar para reordenar"
            >
              <IconGripVertical className="size-3.5" stroke={1.75} />
            </button>
          )}

          {onSelectChange && (
            <Checkbox
              checked={selected}
              onCheckedChange={(checked) => onSelectChange(!!checked)}
              aria-label={`Seleccionar solicitud de ${fullName}`}
            />
          )}

          {certificate.certificate_code ? (
            <div className="ml-1 flex items-center">
              <Badge variant="secondary" className="font-mono text-[11px] font-semibold">
                {certificate.certificate_code}
              </Badge>
              <CopyButton value={certificate.certificate_code} />
            </div>
          ) : (
            <span className="ml-1 font-mono text-[11px] text-muted-foreground">Sin código</span>
          )}
        </div>

        <Badge variant="outline" className="gap-1.5 bg-background px-2 py-0.5 text-[11px]">
          <StatusIcon className={cn('size-3', statusConfig.color)} strokeWidth={2.5} />
          {statusConfig.label}
        </Badge>
      </div>

      {/* Información del Estudiante */}
      <CardHeader className="space-y-1.5 p-4 pb-2.5">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => onPreview?.(certificate)}
                className="line-clamp-1 text-left text-sm font-semibold text-foreground transition-colors hover:text-primary sm:text-base"
              >
                {fullName}
              </button>
              <CopyButton value={fullName} />
            </div>

            <div className="mt-1 inline-flex items-center rounded border border-border/60 bg-muted/40 px-1.5 py-0.5 text-[11px] text-muted-foreground">
              <IconId className="mr-1 size-3 shrink-0" stroke={1.75} />
              <span className="mr-1 font-semibold uppercase">{certificate.document_type}:</span>
              <span className="font-mono tabular-nums">{certificate.document_number}</span>
              <CopyButton value={certificate.document_number} />
            </div>
          </div>

          {status !== 'rejected' && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="-mr-1.5 -mt-1 size-8 shrink-0 text-muted-foreground hover:text-foreground"
                  aria-label="Opciones de la solicitud"
                >
                  <IconDotsVertical className="size-4" stroke={1.75} />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuItem onClick={() => onPreview?.(certificate)}>
                  <IconEye className="mr-2 size-4" stroke={1.75} />
                  Vista rápida
                </DropdownMenuItem>
                {certificate.id && (
                  <>
                    <DropdownMenuItem asChild>
                      <Link href={`/certificate-requests/${certificate.id}/view`}>
                        <IconFileTypePdf className="mr-2 size-4" stroke={1.75} />
                        Ver PDF
                      </Link>
                    </DropdownMenuItem>
                    {status === 'pending' && (canCreate || canApprove) && (
                      <DropdownMenuItem asChild>
                        <Link href={`/certificate-requests/${certificate.id}/edit`}>
                          <IconEdit className="mr-2 size-4" stroke={1.75} />
                          Editar
                        </Link>
                      </DropdownMenuItem>
                    )}
                  </>
                )}

                {status === 'approved' && canApprove && onSendEmail && (
                  <>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      onClick={() => onSendEmail(certificate)}
                      className="text-info focus:text-info"
                    >
                      <IconSend className="mr-2 size-4" stroke={1.75} />
                      Enviar por Correo
                    </DropdownMenuItem>
                  </>
                )}

                {status === 'pending' && (canApprove || canDelete) && (
                  <>
                    <DropdownMenuSeparator />
                    {canApprove && (
                      <>
                        {onApprove && (
                          <DropdownMenuItem
                            onClick={() => onApprove(certificate)}
                            className="text-success focus:text-success"
                          >
                            <IconCheck className="mr-2 size-4" stroke={2} />
                            Aprobar Solicitud
                          </DropdownMenuItem>
                        )}
                        {onReject && (
                          <DropdownMenuItem
                            onClick={() => onReject(certificate)}
                            className="text-destructive focus:text-destructive"
                          >
                            <IconX className="mr-2 size-4" stroke={2} />
                            Rechazar Solicitud
                          </DropdownMenuItem>
                        )}
                      </>
                    )}
                    {canDelete && onDelete && (
                      <DropdownMenuItem
                        onClick={() => onDelete(certificate)}
                        className="text-destructive focus:text-destructive"
                      >
                        <IconTrash className="mr-2 size-4" stroke={1.75} />
                        Eliminar
                      </DropdownMenuItem>
                    )}
                  </>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </CardHeader>

      {/* Curso y Contacto */}
      <CardContent className="flex-1 space-y-3 px-4 pt-0 pb-3.5">
        <div className="rounded-lg border border-border/70 bg-muted/25 p-2.5">
          <div className="flex items-start gap-2">
            <IconBook2 className="mt-0.5 size-4 shrink-0 text-primary" stroke={1.75} />
            <div className="min-w-0 flex-1">
              <p className="line-clamp-2 text-xs font-medium leading-snug text-foreground sm:text-sm">
                {certificate.course_name}
              </p>
              <div className="mt-1 flex items-center gap-3 text-[11px] text-muted-foreground">
                <span className="inline-flex items-center gap-1">
                  <IconClock className="size-3" stroke={1.75} />
                  {certificate.course_hours} hrs
                </span>
                <span>•</span>
                <span>{certificate.grades_snapshot?.length ?? 0} temas</span>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-1 text-xs text-muted-foreground">
          {certificate.email && (
            <div className="flex items-center">
              <IconMail className="mr-1.5 size-3.5 shrink-0" stroke={1.75} />
              <span className="truncate">{certificate.email}</span>
              <CopyButton value={certificate.email} />
            </div>
          )}

          {certificate.phone_number && (
            <div className="flex items-center font-medium text-success">
              <IconBrandWhatsapp className="mr-1.5 size-3.5 shrink-0" stroke={1.75} />
              <span className="tabular-nums">
                {certificate.phone_prefix} {certificate.phone_number}
              </span>
              <CopyButton value={certificate.phone_number} />
            </div>
          )}
        </div>
      </CardContent>

      {/* Pie con fecha */}
      <CardFooter className="flex items-center justify-between border-t border-border bg-muted/20 px-4 py-2 text-[11px] text-muted-foreground">
        <span className="inline-flex items-center gap-1.5">
          <IconCalendar className="size-3.5" stroke={1.75} />
          {certificate.created_at
            ? dayjs(certificate.created_at).format('DD/MM/YYYY hh:mm a')
            : 'Fecha no disponible'}
        </span>

        <button
          type="button"
          onClick={() => onPreview?.(certificate)}
          className="font-medium text-primary hover:underline"
        >
          Ver detalle
        </button>
      </CardFooter>
    </Card>
  );
}
