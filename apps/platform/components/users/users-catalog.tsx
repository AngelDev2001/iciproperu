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
  IconBrandWhatsapp,
  IconChevronLeft,
  IconChevronRight,
  IconChevronsLeft,
  IconChevronsRight,
  IconCircleCheckFilled,
  IconCircleDashed,
  IconCircleXFilled,
  IconDotsVertical,
  IconEdit,
  IconEye,
  IconGripVertical,
  IconLayoutGrid,
  IconList,
  IconMail,
  IconPlus,
  IconSearch,
  IconShield,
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
import { setUserStatus, softDeleteUser } from '@/app/actions/profiles-actions';
import { getRoleLabel, getStatusBadgeInfo, UserCard } from './user-card';
import { UserProfileRecord } from './user-form';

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

function DraggableRow({ row }: { row: Row<UserProfileRecord> }) {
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

interface UsersCatalogProps {
  initialData: UserProfileRecord[];
}

export function UsersCatalog({ initialData }: UsersCatalogProps) {
  const router = useRouter();
  const { user: currentUser } = useUser();

  const canEdit = hasUserPermission(currentUser, 'users', 'edit');
  const canSuspend = hasUserPermission(currentUser, 'users', 'suspend');

  const [viewMode, setViewMode] = React.useState<'table' | 'cards'>('table');
  const [data, setData] = React.useState<UserProfileRecord[]>(() => initialData);
  const [globalFilter, setGlobalFilter] = React.useState('');
  const [previewUser, setPreviewUser] = React.useState<UserProfileRecord | null>(null);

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
    async (user: UserProfileRecord) => {
      if (!user.id || !canSuspend) return;
      const isCurrentlyActive = user.status === 'active';
      const nextStatus = isCurrentlyActive ? 'inactive' : 'active';

      const { error } = await setUserStatus(user.id, nextStatus);
      if (!error) {
        setData((prev) =>
          prev.map((item) => (item.id === user.id ? { ...item, status: nextStatus } : item)),
        );
        toast.success(`Usuario marcado como ${nextStatus === 'active' ? 'activo' : 'inactivo'}`);
        router.refresh();
      } else {
        toast.error('No se pudo actualizar el estado del usuario');
      }
    },
    [canSuspend, router],
  );

  const handleDelete = React.useCallback(
    async (user: UserProfileRecord) => {
      if (!user.id || !canSuspend) return;
      if (!confirm('¿Estás seguro de eliminar este usuario?')) return;

      const res = await softDeleteUser(user.id);
      if (res.success) {
        setData((prev) => prev.filter((item) => item.id !== user.id));
        toast.success('Usuario eliminado correctamente');
        router.refresh();
      } else {
        toast.error(res.error || 'No se pudo eliminar el usuario');
      }
    },
    [canSuspend, router],
  );

  const columns = React.useMemo<ColumnDef<UserProfileRecord>[]>(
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
        id: 'user',
        header: 'Usuario / Contacto',
        cell: ({ row }) => {
          const user = row.original;
          const fullName =
            `${user.first_names || ''} ${user.paternal_surname || ''} ${user.maternal_surname || ''}`.trim() ||
            'Sin nombre';
          const initials =
            `${user.first_names?.[0] || ''}${user.paternal_surname?.[0] || ''}`.toUpperCase();

          return (
            <div className="flex min-w-[230px] items-start gap-3 py-1">
              <div className="mt-0.5 hidden size-9 shrink-0 items-center justify-center rounded-full border border-border bg-secondary text-xs font-semibold text-secondary-foreground sm:flex">
                {initials || 'U'}
              </div>

              <div className="flex min-w-0 flex-col gap-1">
                <div className="flex items-center">
                  <button
                    type="button"
                    onClick={() => setPreviewUser(user)}
                    className="truncate text-left text-sm font-semibold text-foreground transition-colors hover:text-primary"
                  >
                    {fullName}
                  </button>
                  <CopyButton value={fullName} />
                </div>

                <div className="flex flex-col items-start gap-1 text-[11px] text-muted-foreground">
                  {user.document_number && (
                    <div className="flex items-center rounded border border-border/50 bg-muted/50 px-1.5 py-0.5">
                      <span className="mr-1 text-[10px] font-bold uppercase">
                        {user.document_type || 'DNI'}:
                      </span>
                      <span className="tabular-nums">{user.document_number}</span>
                      <CopyButton value={user.document_number} />
                    </div>
                  )}

                  {user.email && (
                    <div className="flex items-center">
                      <IconMail className="mr-1 size-3 shrink-0" stroke={1.75} />
                      <span className="max-w-[200px] truncate">{user.email}</span>
                      <CopyButton value={user.email} />
                    </div>
                  )}

                  {user.phone && (
                    <div className="flex items-center font-medium text-success">
                      <IconBrandWhatsapp className="mr-1 size-3 shrink-0" stroke={1.75} />
                      <span className="tabular-nums">
                        {user.country_code || '+51'} {user.phone}
                      </span>
                      <CopyButton value={user.phone} />
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        },
        enableHiding: false,
      },
      {
        accessorKey: 'role',
        header: 'Rol / Código',
        cell: ({ row }) => {
          const user = row.original;
          const roleCode = user.promoter_code || user.student_code;

          return (
            <div className="flex flex-col items-start gap-1">
              <Badge variant="secondary" className="gap-1.5 px-2 py-0.5 text-xs font-medium">
                <IconShield className="size-3 text-primary" stroke={1.75} />
                {getRoleLabel(user.role)}
              </Badge>

              {roleCode && (
                <span className="text-[11px] font-medium tabular-nums text-muted-foreground">
                  Cód: {roleCode}
                </span>
              )}
              {user.role === 'teacher' && user.academic_specialty && (
                <span className="line-clamp-1 max-w-[160px] text-[11px] text-muted-foreground">
                  {user.academic_specialty}
                </span>
              )}
            </div>
          );
        },
      },
      {
        id: 'location',
        header: 'Ubicación',
        cell: ({ row }) => {
          const { district, province, region } = row.original;
          const primary = [district, province].filter(Boolean).join(', ');

          return (
            <div className="flex min-w-[140px] flex-col text-xs">
              <span className="font-medium text-foreground">{primary || '—'}</span>
              {region && <span className="text-[11px] text-muted-foreground">{region}</span>}
            </div>
          );
        },
      },
      {
        accessorKey: 'status',
        header: 'Estado',
        cell: ({ row }) => {
          const statusInfo = getStatusBadgeInfo(row.original.status);

          return (
            <Badge variant="outline" className="gap-1.5 px-2 py-0.5 text-muted-foreground">
              {statusInfo.state === 'active' && (
                <IconCircleCheckFilled className="size-3.5 text-success" />
              )}
              {statusInfo.state === 'suspended' && (
                <IconCircleXFilled className="size-3.5 text-destructive" />
              )}
              {statusInfo.state === 'inactive' && (
                <IconCircleDashed className="size-3.5 text-muted-foreground" stroke={1.75} />
              )}
              {statusInfo.label}
            </Badge>
          );
        },
      },
      {
        id: 'actions',
        cell: ({ row }) => {
          const user = row.original;
          const isActive = user.status === 'active';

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
                  <DropdownMenuItem onClick={() => setPreviewUser(user)}>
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

                  {canSuspend && (
                    <>
                      <DropdownMenuItem onClick={() => handleToggleStatus(user)}>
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
                      <DropdownMenuSeparator />
                      <DropdownMenuItem variant="destructive" onClick={() => handleDelete(user)}>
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
    [canEdit, canSuspend, handleDelete, handleToggleStatus],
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

      const u = row.original;
      const fullName =
        `${u.first_names || ''} ${u.paternal_surname || ''} ${u.maternal_surname || ''}`.toLowerCase();
      const doc = u.document_number?.toLowerCase() ?? '';
      const email = u.email?.toLowerCase() ?? '';
      const roleLabel = getRoleLabel(u.role).toLowerCase();
      const code = (u.promoter_code || u.student_code || '').toLowerCase();
      const location = `${u.region || ''} ${u.province || ''} ${u.district || ''}`.toLowerCase();

      return (
        fullName.includes(search) ||
        doc.includes(search) ||
        email.includes(search) ||
        roleLabel.includes(search) ||
        code.includes(search) ||
        location.includes(search)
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
      {/* Encabezado + Selector de vista */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-lg font-semibold tracking-tight sm:text-xl md:text-2xl">Usuarios</h1>
          <p className="text-xs text-muted-foreground sm:text-sm">
            {data.length} {data.length === 1 ? 'integrante registrado' : 'integrantes registrados'}{' '}
            en la plataforma.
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

          <PermissionGate module="users" action="create">
            <Button asChild size="sm" className="h-9 gap-1.5 px-3.5 text-xs sm:text-sm">
              <Link href="/users/create">
                <IconPlus className="size-4" stroke={2} />
                <span>Nuevo Usuario</span>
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
          placeholder="Buscar por nombre, DNI, correo, rol, código o ubicación..."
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
                        ? 'No se encontraron usuarios que coincidan con tu búsqueda.'
                        : 'No hay usuarios registrados.'}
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
                  <UserCard
                    key={cardId}
                    sortableId={cardId}
                    user={row.original}
                    selected={row.getIsSelected()}
                    onSelectChange={(checked) => row.toggleSelected(checked)}
                    onPreview={setPreviewUser}
                    onToggleStatus={canSuspend ? handleToggleStatus : undefined}
                    onDelete={canSuspend ? handleDelete : undefined}
                  />
                );
              })}
            </div>
          </SortableContext>
        </DndContext>
      ) : (
        <div className="flex h-40 items-center justify-center rounded-lg border border-dashed border-border bg-card text-sm text-muted-foreground">
          {globalFilter
            ? 'No se encontraron usuarios que coincidan con tu búsqueda.'
            : 'No hay usuarios registrados.'}
        </div>
      )}

      {/* Paginación */}
      <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center sm:justify-between">
        <div className="text-xs text-muted-foreground sm:text-sm">
          {table.getFilteredSelectedRowModel().rows.length} de{' '}
          {table.getFilteredRowModel().rows.length} usuario(s) seleccionado(s).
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
      <UserDetailDrawer
        user={previewUser}
        open={Boolean(previewUser)}
        onOpenChange={(open) => {
          if (!open) setPreviewUser(null);
        }}
      />
    </div>
  );
}

function UserDetailDrawer({
  user,
  open,
  onOpenChange,
}: {
  user: UserProfileRecord | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const isMobile = useIsMobile();

  if (!user) return null;

  const fullName =
    `${user.first_names || ''} ${user.paternal_surname || ''} ${user.maternal_surname || ''}`.trim() ||
    'Usuario';
  const statusInfo = getStatusBadgeInfo(user.status);
  const roleCode = user.promoter_code || user.student_code;
  const fullLocation = [user.district, user.province, user.region].filter(Boolean).join(', ');

  return (
    <Drawer open={open} onOpenChange={onOpenChange} direction={isMobile ? 'bottom' : 'right'}>
      <DrawerContent>
        <DrawerHeader className="gap-1.5 text-left">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="secondary" className="gap-1 text-xs">
              <IconShield className="size-3 text-primary" stroke={1.75} />
              {getRoleLabel(user.role)}
            </Badge>
            <Badge variant="outline" className="gap-1.5 text-xs">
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
          <DrawerTitle className="text-base sm:text-lg">{fullName}</DrawerTitle>
          <DrawerDescription className="text-xs sm:text-sm">
            {user.document_type?.toUpperCase() || 'DNI'}: {user.document_number || 'No registrado'}
            {roleCode ? ` • Código: ${roleCode}` : ''}
          </DrawerDescription>
        </DrawerHeader>

        <div className="flex flex-col gap-4 overflow-y-auto px-4 text-sm">
          <div className="space-y-2 rounded-lg border border-border bg-muted/30 p-3 text-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="text-muted-foreground">Correo:</span>
              <span className="truncate font-medium text-foreground">{user.email || '—'}</span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-muted-foreground">Celular:</span>
              <span className="font-medium tabular-nums text-foreground">
                {user.phone ? `${user.country_code || '+51'} ${user.phone}` : '—'}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-muted-foreground">Ubicación:</span>
              <span className="text-right font-medium text-foreground">{fullLocation || '—'}</span>
            </div>
          </div>

          {user.role === 'teacher' && (user.academic_specialty || user.academic_degree) && (
            <div className="space-y-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Perfil Docente
              </span>
              <Separator />
              <div className="space-y-1.5 rounded-lg border border-border bg-muted/30 p-3 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-muted-foreground">Especialidad:</span>
                  <span className="font-medium text-foreground">
                    {user.academic_specialty || '—'}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-muted-foreground">Grado:</span>
                  <span className="font-medium text-foreground">{user.academic_degree || '—'}</span>
                </div>
              </div>
            </div>
          )}

          {user.role === 'student' && user.modality && (
            <div className="space-y-1.5 rounded-lg border border-border bg-muted/30 p-3 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted-foreground">Modalidad:</span>
                <span className="font-medium text-foreground">
                  {user.modality === 'inperson' ? 'Presencial' : 'Virtual'}
                </span>
              </div>
            </div>
          )}
        </div>

        <DrawerFooter className="flex-row gap-2">
          {user.id && (
            <PermissionGate module="users" action="edit">
              <Button asChild className="flex-1">
                <Link href={`/users/${user.id}/edit`}>
                  <IconEdit className="mr-2 size-4" stroke={2} />
                  Editar Usuario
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
