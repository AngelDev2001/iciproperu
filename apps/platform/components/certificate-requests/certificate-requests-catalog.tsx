'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  closestCenter,
  DndContext,
  type DragEndEvent,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  type UniqueIdentifier,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import { restrictToParentElement, restrictToVerticalAxis } from '@dnd-kit/modifiers';
import {
  arrayMove,
  rectSortingStrategy,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import dayjs from 'dayjs';
import {
  IconBrandWhatsapp,
  IconCheck,
  IconChevronLeft,
  IconChevronRight,
  IconChevronsLeft,
  IconChevronsRight,
  IconDotsVertical,
  IconEdit,
  IconEye,
  IconFileTypePdf,
  IconGripVertical,
  IconLayoutGrid,
  IconList,
  IconMail,
  IconPlus,
  IconSearch,
  IconSend,
  IconTrash,
  IconX,
} from '@tabler/icons-react';
import {
  type ColumnDef,
  type ColumnFiltersState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  type Row,
  type SortingState,
  useReactTable,
  type VisibilityState,
} from '@tanstack/react-table';
import { toast } from 'sonner';

import { useUser } from '@/components/providers/user-provider';
import { PermissionGate } from '@/components/shared/permission-gate';
import { useIsMobile } from '@/hooks/use-mobile';
import { hasUserPermission } from '@/lib/permissions';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { CopyButton } from '@/components/ui/CopyButton';
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from '@/components/ui/drawer';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  deleteCertificate,
  getNextCertificateCode,
  updateCertificate,
} from '@/app/actions/certificate-actions';
import {
  CERTIFICATE_STATUS_LABELS,
  CertificateStatus,
} from '@/constants/certificate-requests-status';
import { CertificateRecord, CertificateRequestCard } from './certificate-request-card';

function DragHandle({ id }: { id: string }) {
  const { attributes, listeners } = useSortable({ id });

  return (
    <Button
      {...attributes}
      {...listeners}
      variant="ghost"
      size="icon"
      className="size-7 cursor-grab text-muted-foreground hover:bg-transparent active:cursor-grabbing"
    >
      <IconGripVertical className="size-3.5 text-muted-foreground" stroke={1.75} />
      <span className="sr-only">Arrastrar para reordenar</span>
    </Button>
  );
}

function DraggableRow({ row }: { row: Row<CertificateRecord> }) {
  const rowId = row.original.id ?? row.id;
  const { transform, transition, setNodeRef, isDragging } = useSortable({ id: rowId });

  return (
    <TableRow
      data-state={row.getIsSelected() && 'selected'}
      data-dragging={isDragging}
      ref={setNodeRef}
      className="relative z-0 data-[dragging=true]:z-10 data-[dragging=true]:opacity-80"
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
      }}
    >
      {row.getVisibleCells().map((cell) => (
        <TableCell key={cell.id}>
          {flexRender(cell.column.columnDef.cell, cell.getContext())}
        </TableCell>
      ))}
    </TableRow>
  );
}

interface CertificateRequestsCatalogProps {
  initialData: CertificateRecord[];
}

export function CertificateRequestsCatalog({ initialData }: CertificateRequestsCatalogProps) {
  const router = useRouter();
  const { user: currentUser } = useUser();

  const canCreate = hasUserPermission(currentUser, 'certificates', 'create');
  const canApprove = hasUserPermission(currentUser, 'certificates', 'approve');
  const canDelete = hasUserPermission(currentUser, 'certificates', 'delete');

  const [viewMode, setViewMode] = React.useState<'table' | 'cards'>('table');
  const [data, setData] = React.useState<CertificateRecord[]>(() => initialData);
  const [globalFilter, setGlobalFilter] = React.useState('');
  const [previewCertificate, setPreviewCertificate] = React.useState<CertificateRecord | null>(
    null,
  );

  const [rowSelection, setRowSelection] = React.useState({});
  const [columnVisibility, setColumnVisibility] = React.useState<VisibilityState>({});
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>([]);
  const [sorting, setSorting] = React.useState<SortingState>([]);
  const [pagination, setPagination] = React.useState({
    pageIndex: 0,
    pageSize: 10,
  });

  React.useEffect(() => {
    setData(initialData);
  }, [initialData]);

  const handleApprove = React.useCallback(
    async (cert: CertificateRecord) => {
      if (!cert.id || !canApprove) return;
      try {
        const newCode = await getNextCertificateCode();
        const res = await updateCertificate(cert.id, {
          status: 'approved',
          certificate_code: newCode,
        });

        if (res.success) {
          setData((prev) =>
            prev.map((item) =>
              item.id === cert.id
                ? { ...item, status: 'approved', certificate_code: newCode }
                : item,
            ),
          );
          toast.success(`Solicitud aprobada (${newCode})`);
          router.refresh();
        } else {
          toast.error(res.error || 'No se pudo aprobar la solicitud');
        }
      } catch {
        toast.error('Error al generar el código de certificado');
      }
    },
    [canApprove, router],
  );

  const handleReject = React.useCallback(
    async (cert: CertificateRecord) => {
      if (!cert.id || !canApprove) return;
      const res = await updateCertificate(cert.id, { status: 'rejected' });
      if (res.success) {
        setData((prev) =>
          prev.map((item) => (item.id === cert.id ? { ...item, status: 'rejected' } : item)),
        );
        toast.success('Solicitud rechazada');
        router.refresh();
      } else {
        toast.error(res.error || 'No se pudo rechazar la solicitud');
      }
    },
    [canApprove, router],
  );

  const handleDelete = React.useCallback(
    async (cert: CertificateRecord) => {
      if (!cert.id || !canDelete) return;
      if (!confirm('¿Estás seguro de eliminar esta solicitud?')) return;

      const res = await deleteCertificate(cert.id);
      if (res.success) {
        setData((prev) => prev.filter((item) => item.id !== cert.id));
        toast.success('Solicitud eliminada correctamente');
        router.refresh();
      } else {
        toast.error(res.error || 'No se pudo eliminar la solicitud');
      }
    },
    [canDelete, router],
  );

  const handleSendEmail = React.useCallback((cert: CertificateRecord) => {
    toast.info(`Preparando envío de certificado para ${cert.email}`);
  }, []);

  const columns = React.useMemo<ColumnDef<CertificateRecord>[]>(
    () => [
      {
        id: 'drag',
        header: () => null,
        cell: ({ row }) => <DragHandle id={row.original.id ?? row.id} />,
      },
      {
        id: 'select',
        header: ({ table }) => (
          <div className="flex items-center justify-center">
            <Checkbox
              checked={
                table.getIsAllPageRowsSelected() ||
                (table.getIsSomePageRowsSelected() && 'indeterminate')
              }
              onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
              aria-label="Seleccionar todos"
            />
          </div>
        ),
        cell: ({ row }) => (
          <div className="flex items-center justify-center">
            <Checkbox
              checked={row.getIsSelected()}
              onCheckedChange={(value) => row.toggleSelected(!!value)}
              aria-label={`Seleccionar a ${row.original.first_names}`}
            />
          </div>
        ),
        enableSorting: false,
        enableHiding: false,
      },
      {
        accessorKey: 'created_at',
        header: 'Fecha',
        cell: ({ row }) => (
          <span className="whitespace-nowrap text-xs text-muted-foreground sm:text-sm">
            {row.original.created_at
              ? dayjs(row.original.created_at).format('DD/MM/YYYY hh:mm a')
              : '—'}
          </span>
        ),
      },
      {
        id: 'student',
        header: 'Estudiante / Contacto',
        cell: ({ row }) => {
          const {
            first_names,
            paternal_surname,
            maternal_surname,
            document_type,
            document_number,
            email,
            phone_prefix,
            phone_number,
          } = row.original;
          const fullName = `${first_names} ${paternal_surname} ${maternal_surname || ''}`.trim();

          return (
            <div className="flex min-w-[220px] flex-col gap-1 py-1">
              <div className="flex items-center">
                <button
                  type="button"
                  onClick={() => setPreviewCertificate(row.original)}
                  className="text-left text-sm font-semibold text-foreground transition-colors hover:text-primary"
                >
                  {fullName}
                </button>
                <CopyButton value={fullName} />
              </div>

              <div className="flex flex-col items-start gap-1 text-[11px] text-muted-foreground">
                <div className="flex items-center rounded border border-border/50 bg-muted/50 px-1.5 py-0.5">
                  <span className="mr-1 text-[10px] font-bold uppercase">{document_type}:</span>
                  <span className="font-mono tabular-nums">{document_number}</span>
                  <CopyButton value={document_number} />
                </div>

                {email && (
                  <div className="flex items-center">
                    <IconMail className="mr-1 size-3 shrink-0" stroke={1.75} />
                    <span className="max-w-[190px] truncate">{email}</span>
                    <CopyButton value={email} />
                  </div>
                )}

                {phone_number && (
                  <div className="flex items-center font-medium text-success">
                    <IconBrandWhatsapp className="mr-1 size-3 shrink-0" stroke={1.75} />
                    <span className="tabular-nums">
                      {phone_prefix} {phone_number}
                    </span>
                    <CopyButton value={phone_number} />
                  </div>
                )}
              </div>
            </div>
          );
        },
        enableHiding: false,
      },
      {
        accessorKey: 'certificate_code',
        header: 'Código',
        cell: ({ row }) =>
          row.original.certificate_code ? (
            <div className="flex items-center">
              <Badge variant="secondary" className="font-mono text-xs font-semibold">
                {row.original.certificate_code}
              </Badge>
              <CopyButton value={row.original.certificate_code} />
            </div>
          ) : (
            <span className="font-mono text-xs text-muted-foreground">No generado</span>
          ),
      },
      {
        accessorKey: 'course_name',
        header: 'Curso',
        cell: ({ row }) => (
          <div className="flex min-w-[180px] flex-col">
            <span className="line-clamp-1 text-sm font-medium text-foreground">
              {row.original.course_name}
            </span>
            <span className="text-[11px] uppercase text-muted-foreground">
              {row.original.course_hours} horas lectivas
            </span>
          </div>
        ),
      },
      {
        accessorKey: 'status',
        header: 'Estado',
        cell: ({ row }) => {
          const status = (row.original.status || 'pending') as CertificateStatus;
          const config = CERTIFICATE_STATUS_LABELS[status] || CERTIFICATE_STATUS_LABELS.pending;
          const Icon = config.icon;

          return (
            <Badge variant="outline" className="gap-1.5 px-2 py-0.5 text-muted-foreground">
              <Icon className={`size-3 ${config.color}`} strokeWidth={2.5} />
              {config.label}
            </Badge>
          );
        },
      },
      {
        id: 'actions',
        cell: ({ row }) => {
          const cert = row.original;
          const status = (cert.status || 'pending') as CertificateStatus;

          return (
            <div className="flex justify-end">
              {status !== 'rejected' && (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      className="flex size-8 text-muted-foreground data-[state=open]:bg-muted"
                      size="icon"
                    >
                      <IconDotsVertical className="size-4" stroke={1.75} />
                      <span className="sr-only">Abrir menú</span>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-48">
                    <DropdownMenuItem onClick={() => setPreviewCertificate(cert)}>
                      <IconEye className="mr-2 size-4" stroke={1.75} />
                      Vista rápida
                    </DropdownMenuItem>
                    {cert.id && (
                      <>
                        <DropdownMenuItem asChild>
                          <Link href={`/certificate-requests/${cert.id}/view`}>
                            <IconFileTypePdf className="mr-2 size-4" stroke={1.75} />
                            Ver PDF
                          </Link>
                        </DropdownMenuItem>
                        {status === 'pending' && (canCreate || canApprove) && (
                          <DropdownMenuItem asChild>
                            <Link href={`/certificate-requests/${cert.id}/edit`}>
                              <IconEdit className="mr-2 size-4" stroke={1.75} />
                              Editar
                            </Link>
                          </DropdownMenuItem>
                        )}
                      </>
                    )}

                    {status === 'approved' && canApprove && (
                      <>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          onClick={() => handleSendEmail(cert)}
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
                            <DropdownMenuItem
                              onClick={() => handleApprove(cert)}
                              className="text-success focus:text-success"
                            >
                              <IconCheck className="mr-2 size-4" stroke={2} />
                              Aprobar Solicitud
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => handleReject(cert)}
                              className="text-destructive focus:text-destructive"
                            >
                              <IconX className="mr-2 size-4" stroke={2} />
                              Rechazar Solicitud
                            </DropdownMenuItem>
                          </>
                        )}
                        {canDelete && (
                          <DropdownMenuItem
                            onClick={() => handleDelete(cert)}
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
          );
        },
      },
    ],
    [canApprove, canCreate, canDelete, handleApprove, handleDelete, handleReject, handleSendEmail],
  );

  const tableSortableId = React.useId();
  const cardsSortableId = React.useId();

  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 150, tolerance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const dataIds = React.useMemo<UniqueIdentifier[]>(
    () => data.map((item, idx) => item.id ?? `row-${idx}`),
    [data],
  );

  const table = useReactTable({
    data,
    columns,
    state: {
      sorting,
      columnVisibility,
      rowSelection,
      columnFilters,
      globalFilter,
      pagination,
    },
    getRowId: (row, index) => row.id ?? `row-${index}`,
    enableRowSelection: true,
    onRowSelectionChange: setRowSelection,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onGlobalFilterChange: setGlobalFilter,
    onColumnVisibilityChange: setColumnVisibility,
    onPaginationChange: setPagination,
    globalFilterFn: (row, _columnId, filterValue) => {
      const search = String(filterValue).toLowerCase().trim();
      if (!search) return true;

      const fullName =
        `${row.original.first_names} ${row.original.paternal_surname} ${row.original.maternal_surname || ''}`.toLowerCase();
      const doc = row.original.document_number?.toLowerCase() ?? '';
      const email = row.original.email?.toLowerCase() ?? '';
      const code = row.original.certificate_code?.toLowerCase() ?? '';
      const course = row.original.course_name?.toLowerCase() ?? '';

      return (
        fullName.includes(search) ||
        doc.includes(search) ||
        email.includes(search) ||
        code.includes(search) ||
        course.includes(search)
      );
    },
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (active && over && active.id !== over.id) {
      setData((current) => {
        const oldIndex = dataIds.indexOf(active.id);
        const newIndex = dataIds.indexOf(over.id);
        return arrayMove(current, oldIndex, newIndex);
      });
    }
  }

  const paginatedRows = table.getRowModel().rows;
  const visibleIds = React.useMemo<UniqueIdentifier[]>(
    () => paginatedRows.map((row) => row.original.id ?? row.id),
    [paginatedRows],
  );

  return (
    <div className="w-full space-y-4">
      {/* Encabezado + Switcher de vista */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-lg font-semibold tracking-tight sm:text-xl md:text-2xl">
            Solicitudes de Certificados
          </h1>
          <p className="text-xs text-muted-foreground sm:text-sm">
            {data.length} {data.length === 1 ? 'registro encontrado' : 'registros encontrados'} en
            el historial.
          </p>
        </div>

        <div className="flex items-center justify-between gap-2 sm:justify-end">
          <div
            role="group"
            aria-label="Cambiar vista"
            className="inline-flex items-center rounded-lg border border-border bg-muted/50 p-1"
          >
            <Button
              type="button"
              variant={viewMode === 'table' ? 'secondary' : 'ghost'}
              size="sm"
              className="h-7 gap-1.5 px-2.5 text-xs"
              onClick={() => setViewMode('table')}
            >
              <IconList className="size-3.5" stroke={2} />
              <span>Tabla</span>
            </Button>
            <Button
              type="button"
              variant={viewMode === 'cards' ? 'secondary' : 'ghost'}
              size="sm"
              className="h-7 gap-1.5 px-2.5 text-xs"
              onClick={() => setViewMode('cards')}
            >
              <IconLayoutGrid className="size-3.5" stroke={2} />
              <span>Cards</span>
            </Button>
          </div>

          <PermissionGate module="certificates" action="create">
            <Button asChild size="sm" className="h-9 gap-1.5 px-3.5 text-xs sm:text-sm">
              <Link href="/certificate-requests/create">
                <IconPlus className="size-4" stroke={2} />
                <span>Nueva Solicitud</span>
              </Link>
            </Button>
          </PermissionGate>
        </div>
      </div>

      {/* Buscador de ancho completo */}
      <div className="relative w-full">
        <IconSearch
          className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
          stroke={1.75}
        />
        <Input
          type="search"
          value={globalFilter}
          onChange={(e) => setGlobalFilter(e.target.value)}
          placeholder="Buscar por estudiante, DNI, correo, código de certificado o curso..."
          className="h-10 w-full bg-card pr-9 pl-10 text-xs sm:text-sm"
        />
        {globalFilter && (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => setGlobalFilter('')}
            className="absolute top-1/2 right-1.5 size-7 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            aria-label="Limpiar búsqueda"
          >
            <IconX className="size-3.5" stroke={2} />
          </Button>
        )}
      </div>

      {/* VISTA 1: TABLA */}
      {viewMode === 'table' ? (
        <div className="overflow-hidden rounded-lg border border-border bg-card">
          <DndContext
            collisionDetection={closestCenter}
            modifiers={[restrictToVerticalAxis]}
            onDragEnd={handleDragEnd}
            sensors={sensors}
            id={tableSortableId}
          >
            <Table>
              <TableHeader className="sticky top-0 z-10 bg-muted">
                {table.getHeaderGroups().map((headerGroup) => (
                  <TableRow key={headerGroup.id}>
                    {headerGroup.headers.map((header) => (
                      <TableHead key={header.id} colSpan={header.colSpan}>
                        {header.isPlaceholder
                          ? null
                          : flexRender(header.column.columnDef.header, header.getContext())}
                      </TableHead>
                    ))}
                  </TableRow>
                ))}
              </TableHeader>
              <TableBody className="**:data-[slot=table-cell]:first:w-8">
                {paginatedRows.length ? (
                  <SortableContext items={visibleIds} strategy={verticalListSortingStrategy}>
                    {paginatedRows.map((row) => (
                      <DraggableRow key={row.id} row={row} />
                    ))}
                  </SortableContext>
                ) : (
                  <TableRow>
                    <TableCell
                      colSpan={columns.length}
                      className="h-28 text-center text-sm text-muted-foreground"
                    >
                      {globalFilter
                        ? 'No se encontraron solicitudes que coincidan con tu búsqueda.'
                        : 'No hay solicitudes de certificados registradas.'}
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </DndContext>
        </div>
      ) : /* VISTA 2: CARDS CON DRAG & DROP */
      paginatedRows.length ? (
        <DndContext
          collisionDetection={closestCenter}
          modifiers={[restrictToParentElement]}
          onDragEnd={handleDragEnd}
          sensors={sensors}
          id={cardsSortableId}
        >
          <SortableContext items={visibleIds} strategy={rectSortingStrategy}>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {paginatedRows.map((row) => {
                const cardId = row.original.id ?? row.id;
                return (
                  <CertificateRequestCard
                    key={cardId}
                    sortableId={cardId}
                    certificate={row.original}
                    selected={row.getIsSelected()}
                    onSelectChange={(checked) => row.toggleSelected(checked)}
                    onPreview={setPreviewCertificate}
                    onApprove={canApprove ? handleApprove : undefined}
                    onReject={canApprove ? handleReject : undefined}
                    onDelete={canDelete ? handleDelete : undefined}
                    onSendEmail={canApprove ? handleSendEmail : undefined}
                  />
                );
              })}
            </div>
          </SortableContext>
        </DndContext>
      ) : (
        <div className="flex h-40 items-center justify-center rounded-lg border border-dashed border-border bg-card text-sm text-muted-foreground">
          {globalFilter
            ? 'No se encontraron solicitudes que coincidan con tu búsqueda.'
            : 'No hay solicitudes de certificados registradas.'}
        </div>
      )}

      {/* Paginación */}
      <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center sm:justify-between">
        <div className="text-xs text-muted-foreground sm:text-sm">
          {table.getFilteredSelectedRowModel().rows.length} de{' '}
          {table.getFilteredRowModel().rows.length} solicitud(es) seleccionada(s).
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 sm:justify-end sm:gap-6">
          <div className="flex items-center gap-2">
            <Label htmlFor="rows-per-page" className="text-xs font-medium sm:text-sm">
              Filas por página
            </Label>
            <Select
              value={`${table.getState().pagination.pageSize}`}
              onValueChange={(value) => table.setPageSize(Number(value))}
            >
              <SelectTrigger className="h-8 w-20" id="rows-per-page">
                <SelectValue placeholder={table.getState().pagination.pageSize} />
              </SelectTrigger>
              <SelectContent side="top">
                {[8, 10, 20, 30, 50].map((pageSize) => (
                  <SelectItem key={pageSize} value={`${pageSize}`}>
                    {pageSize}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="text-xs font-medium sm:text-sm">
            Página {table.getState().pagination.pageIndex + 1} de{' '}
            {Math.max(table.getPageCount(), 1)}
          </div>

          <div className="flex items-center gap-1.5">
            <Button
              variant="outline"
              className="hidden size-8 p-0 lg:flex"
              onClick={() => table.setPageIndex(0)}
              disabled={!table.getCanPreviousPage()}
            >
              <span className="sr-only">Primera página</span>
              <IconChevronsLeft className="size-4" stroke={1.75} />
            </Button>
            <Button
              variant="outline"
              className="size-8"
              size="icon"
              onClick={() => table.previousPage()}
              disabled={!table.getCanPreviousPage()}
            >
              <span className="sr-only">Página anterior</span>
              <IconChevronLeft className="size-4" stroke={1.75} />
            </Button>
            <Button
              variant="outline"
              className="size-8"
              size="icon"
              onClick={() => table.nextPage()}
              disabled={!table.getCanNextPage()}
            >
              <span className="sr-only">Página siguiente</span>
              <IconChevronRight className="size-4" stroke={1.75} />
            </Button>
            <Button
              variant="outline"
              className="hidden size-8 lg:flex"
              size="icon"
              onClick={() => table.setPageIndex(table.getPageCount() - 1)}
              disabled={!table.getCanNextPage()}
            >
              <span className="sr-only">Última página</span>
              <IconChevronsRight className="size-4" stroke={1.75} />
            </Button>
          </div>
        </div>
      </div>

      {/* Drawer de vista rápida */}
      <CertificateDetailDrawer
        certificate={previewCertificate}
        open={Boolean(previewCertificate)}
        onOpenChange={(open) => {
          if (!open) setPreviewCertificate(null);
        }}
      />
    </div>
  );
}

function CertificateDetailDrawer({
  certificate,
  open,
  onOpenChange,
}: {
  certificate: CertificateRecord | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const isMobile = useIsMobile();
  const { user: currentUser } = useUser();

  if (!certificate) return null;

  const canEditPending =
    hasUserPermission(currentUser, 'certificates', 'create') ||
    hasUserPermission(currentUser, 'certificates', 'approve');

  const fullName =
    `${certificate.first_names} ${certificate.paternal_surname} ${certificate.maternal_surname || ''}`.trim();
  const status = (certificate.status || 'pending') as CertificateStatus;
  const statusConfig = CERTIFICATE_STATUS_LABELS[status] || CERTIFICATE_STATUS_LABELS.pending;
  const StatusIcon = statusConfig.icon;

  return (
    <Drawer open={open} onOpenChange={onOpenChange} direction={isMobile ? 'bottom' : 'right'}>
      <DrawerContent>
        <DrawerHeader className="gap-1.5 text-left">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="outline" className="gap-1.5 text-xs">
              <StatusIcon className={`size-3 ${statusConfig.color}`} strokeWidth={2.5} />
              {statusConfig.label}
            </Badge>
            {certificate.certificate_code && (
              <Badge variant="secondary" className="font-mono text-xs">
                {certificate.certificate_code}
              </Badge>
            )}
          </div>
          <DrawerTitle className="text-base sm:text-lg">{fullName}</DrawerTitle>
          <DrawerDescription className="text-xs sm:text-sm">
            {certificate.document_type}: {certificate.document_number} • {certificate.course_name} (
            {certificate.course_hours} hrs)
          </DrawerDescription>
        </DrawerHeader>

        <div className="flex flex-col gap-4 overflow-y-auto px-4 text-sm">
          {/* Datos de contacto */}
          <div className="space-y-1.5 rounded-lg border border-border bg-muted/30 p-3 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Correo:</span>
              <span className="font-medium text-foreground">{certificate.email}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Celular:</span>
              <span className="font-mono font-medium text-foreground">
                {certificate.phone_prefix} {certificate.phone_number}
              </span>
            </div>
          </div>

          {/* Notas evaluadas */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Temario y Calificaciones
              </span>
              <span className="font-mono text-xs text-muted-foreground">
                {certificate.grades_snapshot?.length ?? 0} temas
              </span>
            </div>
            <Separator />
            <ol className="space-y-2">
              {certificate.grades_snapshot?.map((item, index) => (
                <li
                  key={`${item.topic}-${index}`}
                  className="flex items-center justify-between gap-2.5 rounded-md border border-border bg-muted/30 p-2.5 text-xs sm:text-sm"
                >
                  <div className="flex min-w-0 items-start gap-2">
                    <span className="flex size-5 shrink-0 items-center justify-center rounded bg-secondary font-mono text-[11px] font-semibold text-secondary-foreground">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <span className="leading-snug text-foreground">{item.topic}</span>
                  </div>
                  <Badge variant="secondary" className="shrink-0 font-mono text-xs font-bold">
                    {item.score}
                  </Badge>
                </li>
              ))}
            </ol>
          </div>

          {certificate.internal_observations && (
            <div className="space-y-1.5 rounded-lg border border-border bg-muted/30 p-3">
              <span className="text-xs font-semibold text-foreground">Observaciones internas</span>
              <p className="text-xs leading-relaxed text-muted-foreground">
                {certificate.internal_observations}
              </p>
            </div>
          )}
        </div>

        <DrawerFooter className="flex-row gap-2">
          {certificate.id && status === 'pending' && canEditPending && (
            <Button asChild variant="secondary" className="flex-1">
              <Link href={`/certificate-requests/${certificate.id}/edit`}>
                <IconEdit className="mr-2 size-4" stroke={2} />
                Editar
              </Link>
            </Button>
          )}
          {certificate.id && (
            <Button asChild className="flex-1">
              <Link href={`/certificate-requests/${certificate.id}/view`}>
                <IconFileTypePdf className="mr-2 size-4" stroke={2} />
                Ver PDF
              </Link>
            </Button>
          )}
          <DrawerClose asChild>
            <Button variant="outline" className="flex-1">
              Cerrar
            </Button>
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
