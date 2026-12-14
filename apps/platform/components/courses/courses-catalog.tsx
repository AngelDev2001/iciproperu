'use client';

import * as React from 'react';
import Link from 'next/link';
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
import {
  IconBook2,
  IconCategory,
  IconChevronLeft,
  IconChevronRight,
  IconChevronsLeft,
  IconChevronsRight,
  IconCircleCheckFilled,
  IconCircleDashed,
  IconDotsVertical,
  IconEdit,
  IconEye,
  IconGripVertical,
  IconLayoutGrid,
  IconList,
  IconPhoto,
  IconPlus,
  IconSearch,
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
import { setStatusCourse, softDeleteCourse } from '@/app/actions/course-actions';
import { CourseCard, CourseWithStatus, MODALITY_CONFIG, STATUS_CONFIG } from './course-card';

function CourseThumbnail({ src, alt }: { src: string | null; alt: string }) {
  const [hasError, setHasError] = React.useState(false);

  React.useEffect(() => {
    setHasError(false);
  }, [src]);

  return (
    <div className="hidden size-9 shrink-0 overflow-hidden rounded-md border border-border bg-muted sm:flex sm:items-center sm:justify-center">
      {src && !hasError ? (
        <img
          src={src}
          alt={alt}
          onError={() => setHasError(true)}
          className="size-full object-cover"
        />
      ) : (
        <IconPhoto className="size-4 text-muted-foreground" stroke={1.75} />
      )}
    </div>
  );
}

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

function DraggableRow({ row }: { row: Row<CourseWithStatus> }) {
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

interface CoursesCatalogProps {
  initialData: CourseWithStatus[];
}

export function CoursesCatalog({ initialData }: CoursesCatalogProps) {
  const { user: currentUser } = useUser();
  const canEdit = hasUserPermission(currentUser, 'courses', 'edit');
  const canDelete = hasUserPermission(currentUser, 'courses', 'delete');

  const [viewMode, setViewMode] = React.useState<'table' | 'cards'>('table');
  const [data, setData] = React.useState<CourseWithStatus[]>(() => initialData);
  const [globalFilter, setGlobalFilter] = React.useState('');
  const [previewCourse, setPreviewCourse] = React.useState<CourseWithStatus | null>(null);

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

  const handleToggleStatus = React.useCallback(
    async (course: CourseWithStatus) => {
      if (!course.id || !canEdit) return;
      const currentStatus = (course.status ?? 'active').toLowerCase();
      const nextStatus = currentStatus === 'active' ? 'inactive' : 'active';

      const { error } = await setStatusCourse(course.id, nextStatus);
      if (!error) {
        setData((prev) =>
          prev.map((item) => (item.id === course.id ? { ...item, status: nextStatus } : item)),
        );
        toast.success(`Curso marcado como ${nextStatus === 'active' ? 'activo' : 'inactivo'}`);
      } else {
        toast.error('No se pudo actualizar el estado');
      }
    },
    [canEdit],
  );

  const handleDelete = React.useCallback(
    async (course: CourseWithStatus) => {
      if (!course.id || !canDelete) return;
      const res = await softDeleteCourse(course.id);
      if (res.success) {
        setData((prev) => prev.filter((item) => item.id !== course.id));
        toast.success('Curso eliminado correctamente');
      } else {
        toast.error(res.error || 'No se pudo eliminar el curso');
      }
    },
    [canDelete],
  );

  const columns = React.useMemo<ColumnDef<CourseWithStatus>[]>(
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
              aria-label={`Seleccionar ${row.original.title}`}
            />
          </div>
        ),
        enableSorting: false,
        enableHiding: false,
      },
      {
        accessorKey: 'course_code',
        header: 'Código',
        cell: ({ row }) => (
          <Badge variant="secondary" className="font-mono text-xs font-semibold">
            {row.original.course_code}
          </Badge>
        ),
      },
      {
        accessorKey: 'title',
        header: 'Curso',
        cell: ({ row }) => {
          const imageSrc =
            typeof row.original.image_url === 'string' && row.original.image_url.trim().length > 0
              ? row.original.image_url
              : null;

          return (
            <div className="flex min-w-[200px] items-center gap-3">
              <CourseThumbnail src={imageSrc} alt={row.original.title} />
              <div className="min-w-0">
                <button
                  type="button"
                  onClick={() => setPreviewCourse(row.original)}
                  className="line-clamp-1 text-left text-sm font-medium text-foreground transition-colors hover:text-primary"
                >
                  {row.original.title}
                </button>
                {row.original.description && (
                  <p className="line-clamp-1 max-w-md text-xs text-muted-foreground">
                    {row.original.description}
                  </p>
                )}
              </div>
            </div>
          );
        },
        enableHiding: false,
      },
      {
        accessorKey: 'modality',
        header: 'Modalidad',
        cell: ({ row }) => {
          const modality = MODALITY_CONFIG[row.original.modality] ?? MODALITY_CONFIG.online;
          const ModalityIcon = modality.icon;

          return (
            <Badge variant="outline" className="gap-1.5 px-2 py-0.5 text-muted-foreground">
              <ModalityIcon className="size-3.5 text-primary" stroke={1.75} />
              {modality.label}
            </Badge>
          );
        },
      },
      {
        accessorKey: 'status',
        header: 'Estado',
        cell: ({ row }) => {
          const statusKey = (row.original.status ?? 'active').toLowerCase();
          const statusInfo = STATUS_CONFIG[statusKey] ?? {
            label: row.original.status || 'Activo',
            isActive: true,
          };

          return (
            <Badge variant="outline" className="gap-1.5 px-2 py-0.5 text-muted-foreground">
              {statusInfo.isActive ? (
                <IconCircleCheckFilled className="size-3.5 text-success" />
              ) : (
                <IconCircleDashed className="size-3.5 text-muted-foreground" stroke={1.75} />
              )}
              {statusInfo.label}
            </Badge>
          );
        },
      },
      {
        id: 'modules_count',
        header: () => <div className="text-right">Temario</div>,
        cell: ({ row }) => {
          const count = row.original.modules?.length ?? 0;
          return (
            <div className="flex items-center justify-end gap-1.5 text-sm text-muted-foreground">
              <IconBook2 className="size-3.5" stroke={1.75} />
              <span className="font-mono text-xs font-medium text-foreground">{count}</span>
              <span className="text-xs">{count === 1 ? 'módulo' : 'módulos'}</span>
            </div>
          );
        },
      },
      {
        id: 'actions',
        cell: ({ row }) => {
          const isActive = (row.original.status ?? 'active').toLowerCase() === 'active';

          return (
            <div className="flex justify-end">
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
                <DropdownMenuContent align="end" className="w-44">
                  <DropdownMenuItem onClick={() => setPreviewCourse(row.original)}>
                    <IconEye className="mr-2 size-4" stroke={1.75} />
                    Vista rápida
                  </DropdownMenuItem>
                  {canEdit && (
                    <>
                      {row.original.id && (
                        <DropdownMenuItem asChild>
                          <Link href={`/courses/${row.original.id}/edit`}>
                            <IconEdit className="mr-2 size-4" stroke={1.75} />
                            Editar
                          </Link>
                        </DropdownMenuItem>
                      )}
                      <DropdownMenuItem onClick={() => handleToggleStatus(row.original)}>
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
                    </>
                  )}
                  {canDelete && (
                    <>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        variant="destructive"
                        onClick={() => handleDelete(row.original)}
                      >
                        <IconTrash className="mr-2 size-4" stroke={1.75} />
                        Eliminar
                      </DropdownMenuItem>
                    </>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          );
        },
      },
    ],
    [canDelete, canEdit, handleDelete, handleToggleStatus],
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
      const title = row.original.title?.toLowerCase() ?? '';
      const code = row.original.course_code?.toLowerCase() ?? '';
      const desc = row.original.description?.toLowerCase() ?? '';
      return title.includes(search) || code.includes(search) || desc.includes(search);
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
      {/* Encabezado + Selector de vista (Tabla / Cards) */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-lg font-semibold tracking-tight sm:text-xl md:text-2xl">Cursos</h1>
          <p className="text-xs text-muted-foreground sm:text-sm">
            Gestiona el catálogo de programas académicos y su estructura curricular.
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

          <Button asChild variant="outline" size="sm" className="h-9 gap-1.5">
            <Link href="/courses/categories">
              <IconCategory className="size-4" stroke={1.8} />
              <span>Categorías</span>
            </Link>
          </Button>

          <PermissionGate module="courses" action="create">
            <Button asChild size="sm" className="h-9 gap-1.5 px-3.5 text-xs sm:text-sm">
              <Link href="/courses/create">
                <IconPlus className="size-4" stroke={2} />
                <span>Nuevo Curso</span>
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
          placeholder="Buscar por nombre del curso, código o descripción..."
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
                        ? 'No se encontraron cursos que coincidan con tu búsqueda.'
                        : 'No hay cursos registrados.'}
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
                  <CourseCard
                    key={cardId}
                    sortableId={cardId}
                    course={row.original}
                    selected={row.getIsSelected()}
                    onSelectChange={(checked) => row.toggleSelected(checked)}
                    onPreview={setPreviewCourse}
                    onToggleStatus={canEdit ? handleToggleStatus : undefined}
                    onDelete={canDelete ? handleDelete : undefined}
                  />
                );
              })}
            </div>
          </SortableContext>
        </DndContext>
      ) : (
        <div className="flex h-40 items-center justify-center rounded-lg border border-dashed border-border bg-card text-sm text-muted-foreground">
          {globalFilter
            ? 'No se encontraron cursos que coincidan con tu búsqueda.'
            : 'No hay cursos registrados.'}
        </div>
      )}

      {/* Paginación */}
      <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center sm:justify-between">
        <div className="text-xs text-muted-foreground sm:text-sm">
          {table.getFilteredSelectedRowModel().rows.length} de{' '}
          {table.getFilteredRowModel().rows.length} curso(s) seleccionado(s).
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
      <CourseDetailDrawer
        course={previewCourse}
        open={Boolean(previewCourse)}
        onOpenChange={(open) => {
          if (!open) setPreviewCourse(null);
        }}
      />
    </div>
  );
}

function CourseDetailDrawer({
  course,
  open,
  onOpenChange,
}: {
  course: CourseWithStatus | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const isMobile = useIsMobile();
  const [imgError, setImgError] = React.useState(false);

  React.useEffect(() => {
    setImgError(false);
  }, [course?.image_url]);

  if (!course) return null;

  const modality = MODALITY_CONFIG[course.modality] ?? MODALITY_CONFIG.online;
  const ModalityIcon = modality.icon;
  const imageSrc =
    typeof course.image_url === 'string' && course.image_url.trim().length > 0 && !imgError
      ? course.image_url
      : null;

  return (
    <Drawer open={open} onOpenChange={onOpenChange} direction={isMobile ? 'bottom' : 'right'}>
      <DrawerContent>
        <DrawerHeader className="gap-1.5 text-left">
          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="font-mono text-xs">
              {course.course_code}
            </Badge>
            <Badge variant="outline" className="gap-1 text-xs">
              <ModalityIcon className="size-3.5 text-primary" stroke={1.75} />
              {modality.label}
            </Badge>
          </div>
          <DrawerTitle className="text-base sm:text-lg">{course.title}</DrawerTitle>
          <DrawerDescription className="text-xs sm:text-sm">
            {course.description || 'Sin descripción disponible.'}
          </DrawerDescription>
        </DrawerHeader>

        <div className="flex flex-col gap-4 overflow-y-auto px-4 text-sm">
          {imageSrc && (
            <div className="aspect-video w-full overflow-hidden rounded-lg border border-border bg-muted">
              <img
                src={imageSrc}
                alt={course.title}
                onError={() => setImgError(true)}
                className="size-full object-cover"
              />
            </div>
          )}

          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Temario del Curso
              </span>
              <span className="font-mono text-xs text-muted-foreground">
                {course.modules?.length ?? 0} módulos
              </span>
            </div>
            <Separator />
            <ol className="space-y-2">
              {course.modules?.map((mod, index) => (
                <li
                  key={`${mod.title}-${index}`}
                  className="flex items-start gap-2.5 rounded-md border border-border bg-muted/30 p-2.5 text-xs sm:text-sm"
                >
                  <span className="flex size-5 shrink-0 items-center justify-center rounded bg-secondary font-mono text-[11px] font-semibold text-secondary-foreground">
                    {String(mod.order ?? index + 1).padStart(2, '0')}
                  </span>
                  <span className="leading-snug text-foreground">{mod.title}</span>
                </li>
              ))}
            </ol>
          </div>

          {course.internal_observations && (
            <div className="space-y-1.5 rounded-lg border border-border bg-muted/30 p-3">
              <span className="text-xs font-semibold text-foreground">Observaciones internas</span>
              <p className="text-xs leading-relaxed text-muted-foreground">
                {course.internal_observations}
              </p>
            </div>
          )}
        </div>

        <DrawerFooter className="flex-row gap-2">
          {course.id && (
            <PermissionGate module="courses" action="edit">
              <Button asChild className="flex-1">
                <Link href={`/courses/${course.id}/edit`}>
                  <IconEdit className="mr-2 size-4" stroke={2} />
                  Editar Curso
                </Link>
              </Button>
            </PermissionGate>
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
