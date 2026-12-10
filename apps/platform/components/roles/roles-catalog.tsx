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
import {
  IconCheck,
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
  IconKey,
  IconLayoutGrid,
  IconList,
  IconPlus,
  IconSearch,
  IconShieldCheck,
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
import dayjs from 'dayjs';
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
import { setRoleStatus, softDeleteRole } from '@/app/actions/role-actions';
import { PERMISSION_MODULES } from '@/lib/validations/role';
import { getRolePermissionStats, RoleCard, RoleRecord } from './role-card';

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

function DraggableRow({ row }: { row: Row<RoleRecord> }) {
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

interface RolesCatalogProps {
  initialData: RoleRecord[];
}

export function RolesCatalog({ initialData }: RolesCatalogProps) {
  const router = useRouter();
  const { user: currentUser } = useUser();

  const canEdit = hasUserPermission(currentUser, 'roles', 'edit');
  const canDelete = hasUserPermission(currentUser, 'roles', 'delete');

  const [viewMode, setViewMode] = React.useState<'table' | 'cards'>('table');
  const [data, setData] = React.useState<RoleRecord[]>(() => initialData);
  const [globalFilter, setGlobalFilter] = React.useState('');
  const [previewRole, setPreviewRole] = React.useState<RoleRecord | null>(null);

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
    async (role: RoleRecord) => {
      if (!canEdit) return;
      const nextStatus = role.status === 'active' ? 'inactive' : 'active';
      const res = await setRoleStatus(role.id, nextStatus);

      if (res.success) {
        setData((prev) =>
          prev.map((item) => (item.id === role.id ? { ...item, status: nextStatus } : item)),
        );
        toast.success(`Rol marcado como ${nextStatus === 'active' ? 'activo' : 'inactivo'}`);
        router.refresh();
      } else {
        toast.error(res.error || 'No se pudo actualizar el estado del rol');
      }
    },
    [canEdit, router],
  );

  const handleDelete = React.useCallback(
    async (role: RoleRecord) => {
      if (!canDelete) return;
      if (!confirm(`¿Estás seguro de eliminar el rol "${role.name}"?`)) return;

      const res = await softDeleteRole(role.id);
      if (res.success) {
        setData((prev) => prev.filter((item) => item.id !== role.id));
        toast.success('Rol eliminado correctamente');
        router.refresh();
      } else {
        toast.error(res.error || 'No se pudo eliminar el rol');
      }
    },
    [canDelete, router],
  );

  const columns = React.useMemo<ColumnDef<RoleRecord>[]>(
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
              aria-label={`Seleccionar ${row.original.name}`}
            />
          </div>
        ),
        enableSorting: false,
        enableHiding: false,
      },
      {
        accessorKey: 'name',
        header: 'Rol / Descripción',
        cell: ({ row }) => {
          const role = row.original;
          return (
            <div className="flex min-w-[240px] items-start gap-3 py-1">
              <div className="mt-0.5 hidden size-9 shrink-0 items-center justify-center rounded-lg border border-primary/20 bg-primary/10 text-primary sm:flex">
                <IconShieldCheck className="size-4.5" stroke={1.85} />
              </div>

              <div className="min-w-0 flex-1 space-y-0.5">
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setPreviewRole(role)}
                    className="truncate text-left text-sm font-semibold text-foreground transition-colors hover:text-primary"
                  >
                    {role.name}
                  </button>
                  <CopyButton value={role.name} />
                </div>
                <p className="line-clamp-2 max-w-[340px] text-xs text-muted-foreground">
                  {role.description}
                </p>
              </div>
            </div>
          );
        },
        enableHiding: false,
      },
      {
        id: 'modules',
        header: 'Módulos Habilitados',
        cell: ({ row }) => {
          const role = row.original;
          const stats = getRolePermissionStats(role.permissions);

          return (
            <div className="flex max-w-[260px] flex-wrap gap-1.5">
              {stats.activeModules.length > 0 ? (
                <>
                  {stats.activeModules.slice(0, 3).map((mod) => (
                    <Badge
                      key={mod.key}
                      variant="secondary"
                      className="px-2 py-0.5 text-[11px] font-normal"
                    >
                      {mod.title} ({role.permissions?.[mod.key]?.length ?? 0})
                    </Badge>
                  ))}
                  {stats.activeModules.length > 3 && (
                    <Badge variant="outline" className="px-2 py-0.5 text-[11px] tabular-nums">
                      +{stats.activeModules.length - 3}
                    </Badge>
                  )}
                </>
              ) : (
                <span className="text-xs text-muted-foreground">Sin módulos</span>
              )}
            </div>
          );
        },
      },
      {
        id: 'coverage',
        header: 'Permisos',
        cell: ({ row }) => {
          const stats = getRolePermissionStats(row.original.permissions);
          return (
            <div className="flex min-w-[120px] flex-col gap-1">
              <div className="flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-1 font-medium tabular-nums text-foreground">
                  <IconKey className="size-3.5 text-primary" stroke={1.75} />
                  {stats.activeCount}/{stats.totalCount}
                </span>
                <span className="text-[11px] tabular-nums text-muted-foreground">
                  {stats.percentage}%
                </span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-primary"
                  style={{ width: `${stats.percentage}%` }}
                />
              </div>
            </div>
          );
        },
      },
      {
        accessorKey: 'status',
        header: 'Estado',
        cell: ({ row }) => {
          const isActive = row.original.status === 'active';
          return (
            <Badge variant="outline" className="gap-1.5 px-2 py-0.5 text-muted-foreground">
              {isActive ? (
                <IconCircleCheckFilled className="size-3.5 text-success" />
              ) : (
                <IconCircleDashed className="size-3.5 text-muted-foreground" stroke={1.75} />
              )}
              {isActive ? 'Activo' : 'Inactivo'}
            </Badge>
          );
        },
      },
      {
        accessorKey: 'created_at',
        header: 'Creado',
        cell: ({ row }) => (
          <span className="whitespace-nowrap text-xs tabular-nums text-muted-foreground">
            {row.original.created_at ? dayjs(row.original.created_at).format('DD/MM/YYYY') : '—'}
          </span>
        ),
      },
      {
        id: 'actions',
        cell: ({ row }) => {
          const role = row.original;
          const isActive = role.status === 'active';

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
                  <DropdownMenuItem onClick={() => setPreviewRole(role)}>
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
                      <DropdownMenuItem onClick={() => handleToggleStatus(role)}>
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
                      <DropdownMenuItem variant="destructive" onClick={() => handleDelete(role)}>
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

      const r = row.original;
      const name = r.name?.toLowerCase() ?? '';
      const desc = r.description?.toLowerCase() ?? '';
      const slug = r.slug?.toLowerCase() ?? '';
      const activeModTitles = getRolePermissionStats(r.permissions)
        .activeModules.map((m) => m.title.toLowerCase())
        .join(' ');

      return (
        name.includes(search) ||
        desc.includes(search) ||
        slug.includes(search) ||
        activeModTitles.includes(search)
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
            Roles y Permisos
          </h1>
          <p className="text-xs text-muted-foreground sm:text-sm">
            {data.length} {data.length === 1 ? 'rol configurado' : 'roles configurados'} en el
            sistema.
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

          <PermissionGate module="roles" action="create">
            <Button asChild size="sm" className="h-9 gap-1.5 px-3.5 text-xs sm:text-sm">
              <Link href="/roles/create">
                <IconPlus className="size-4" stroke={2} />
                <span>Nuevo Rol</span>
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
          type="text"
          value={globalFilter}
          onChange={(e) => setGlobalFilter(e.target.value)}
          placeholder="Buscar por nombre de rol, descripción o módulo habilitado..."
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
                        ? 'No se encontraron roles que coincidan con tu búsqueda.'
                        : 'No hay roles registrados.'}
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
                  <RoleCard
                    key={cardId}
                    sortableId={cardId}
                    role={row.original}
                    selected={row.getIsSelected()}
                    onSelectChange={(checked) => row.toggleSelected(checked)}
                    onPreview={setPreviewRole}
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
            ? 'No se encontraron roles que coincidan con tu búsqueda.'
            : 'No hay roles registrados.'}
        </div>
      )}

      {/* Paginación */}
      <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center sm:justify-between">
        <div className="text-xs text-muted-foreground sm:text-sm">
          {table.getFilteredSelectedRowModel().rows.length} de{' '}
          {table.getFilteredRowModel().rows.length} rol(es) seleccionado(s).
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

      {/* Drawer de vista previa de permisos */}
      <RoleDetailDrawer
        role={previewRole}
        open={Boolean(previewRole)}
        onOpenChange={(open) => {
          if (!open) setPreviewRole(null);
        }}
      />
    </div>
  );
}

function RoleDetailDrawer({
  role,
  open,
  onOpenChange,
}: {
  role: RoleRecord | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const isMobile = useIsMobile();

  if (!role) return null;

  const isActive = role.status === 'active';
  const stats = getRolePermissionStats(role.permissions);

  return (
    <Drawer open={open} onOpenChange={onOpenChange} direction={isMobile ? 'bottom' : 'right'}>
      <DrawerContent>
        <DrawerHeader className="gap-1.5 text-left">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="outline" className="gap-1.5 text-xs">
              {isActive ? (
                <IconCircleCheckFilled className="size-3 text-success" />
              ) : (
                <IconCircleDashed className="size-3 text-muted-foreground" stroke={2} />
              )}
              {isActive ? 'Activo' : 'Inactivo'}
            </Badge>
            <Badge variant="secondary" className="text-xs tabular-nums">
              {stats.activeCount}/{stats.totalCount} permisos ({stats.percentage}%)
            </Badge>
          </div>
          <DrawerTitle className="text-base sm:text-lg">{role.name}</DrawerTitle>
          <DrawerDescription className="text-xs sm:text-sm">{role.description}</DrawerDescription>
        </DrawerHeader>

        <div className="flex flex-col gap-4 overflow-y-auto px-4 text-sm">
          <div className="space-y-2.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Permisos por Módulo
            </span>
            <Separator />

            <div className="space-y-2.5">
              {PERMISSION_MODULES.map((mod) => {
                const activeKeys = role.permissions?.[mod.key] ?? [];
                const activeOptions = mod.options.filter((opt) => activeKeys.includes(opt.key));

                return (
                  <div
                    key={mod.key}
                    className="rounded-lg border border-border bg-muted/30 p-3 text-xs"
                  >
                    <div className="flex items-center justify-between font-semibold text-foreground">
                      <span>{mod.title}</span>
                      <span className="tabular-nums text-muted-foreground">
                        {activeOptions.length}/{mod.options.length}
                      </span>
                    </div>

                    {activeOptions.length > 0 ? (
                      <ul className="mt-2 space-y-1">
                        {activeOptions.map((opt) => (
                          <li
                            key={opt.key}
                            className="flex items-center gap-1.5 text-muted-foreground"
                          >
                            <IconCheck className="size-3.5 shrink-0 text-success" stroke={2.5} />
                            <span className="font-medium text-foreground">{opt.label}:</span>
                            <span className="truncate">{opt.description}</span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="mt-1.5 text-[11px] text-muted-foreground">
                        Sin permisos asignados en este módulo
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <DrawerFooter className="flex-row gap-2">
          <PermissionGate module="roles" action="edit">
            <Button asChild className="flex-1">
              <Link href={`/roles/${role.id}/edit`}>
                <IconEdit className="mr-2 size-4" stroke={2} />
                Editar Rol
              </Link>
            </Button>
          </PermissionGate>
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
