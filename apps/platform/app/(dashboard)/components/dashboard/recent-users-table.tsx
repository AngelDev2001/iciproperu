'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  IconArrowUpRight,
  IconBrandWhatsapp,
  IconChevronLeft,
  IconChevronRight,
  IconCircleCheckFilled,
  IconCircleDashed,
  IconCircleXFilled,
  IconDotsVertical,
  IconEdit,
  IconMail,
  IconSearch,
  IconShield,
  IconUserPlus,
  IconX,
} from '@tabler/icons-react';
import {
  type ColumnDef,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  useReactTable,
} from '@tanstack/react-table';
import dayjs from 'dayjs';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { CopyButton } from '@/components/ui/CopyButton';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { UserProfileRecord } from '@/app/(dashboard)/components/users/user-form';
import { getRoleLabel } from '@/helpers/userHelpers';
import { getStatusBadgeInfo } from '@/app/(dashboard)/components/users/user-card';

class UserProfileRecord {}

export function RecentUsersTable({ users }: { users: UserProfileRecord[] }) {
  const [globalFilter, setGlobalFilter] = React.useState('');

  const columns = React.useMemo<ColumnDef<UserProfileRecord>[]>(
    () => [
      {
        id: 'user',
        header: 'Usuario',
        cell: ({ row }) => {
          const user = row.original;
          const fullName =
            `${user.first_names || ''} ${user.paternal_surname || ''} ${user.maternal_surname || ''}`.trim() ||
            'Sin nombre';
          const initials =
            `${user.first_names?.[0] || ''}${user.paternal_surname?.[0] || ''}`.toUpperCase();

          return (
            <div className="flex min-w-[210px] items-center gap-3">
              <div className="hidden size-8 shrink-0 items-center justify-center rounded-full border border-border bg-secondary text-xs font-semibold text-secondary-foreground sm:flex">
                {initials || 'U'}
              </div>
              <div className="min-w-0">
                <div className="flex items-center">
                  <span className="truncate text-sm font-medium text-foreground">{fullName}</span>
                  <CopyButton value={fullName} />
                </div>
                {user.document_number && (
                  <p className="text-[11px] tabular-nums text-muted-foreground">
                    {(user.document_type || 'DNI').toUpperCase()}: {user.document_number}
                  </p>
                )}
              </div>
            </div>
          );
        },
      },
      {
        id: 'contact',
        header: 'Contacto',
        cell: ({ row }) => {
          const { email, phone, country_code } = row.original;
          return (
            <div className="flex min-w-[180px] flex-col gap-0.5 text-xs text-muted-foreground">
              {email && (
                <div className="flex items-center">
                  <IconMail className="mr-1.5 size-3.5 shrink-0" stroke={1.75} />
                  <span className="max-w-[180px] truncate">{email}</span>
                </div>
              )}
              {phone && (
                <div className="flex items-center font-medium text-success">
                  <IconBrandWhatsapp className="mr-1.5 size-3.5 shrink-0" stroke={1.75} />
                  <span className="tabular-nums">
                    {country_code || '+51'} {phone}
                  </span>
                </div>
              )}
            </div>
          );
        },
      },
      {
        accessorKey: 'role',
        header: 'Rol',
        cell: ({ row }) => {
          const user = row.original;
          const code = user.promoter_code || user.student_code;
          return (
            <div className="flex flex-col items-start gap-1">
              <Badge variant="secondary" className="gap-1.5 px-2 py-0.5 text-xs font-medium">
                <IconShield className="size-3 text-primary" stroke={1.75} />
                {getRoleLabel(user.role)}
              </Badge>
              {code && (
                <span className="text-[11px] tabular-nums text-muted-foreground">Cód: {code}</span>
              )}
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
        accessorKey: 'created_at',
        header: 'Registro',
        cell: ({ row }) => (
          <span className="whitespace-nowrap text-xs tabular-nums text-muted-foreground">
            {row.original.created_at ? dayjs(row.original.created_at).format('DD/MM/YYYY') : '—'}
          </span>
        ),
      },
      {
        id: 'actions',
        cell: ({ row }) => {
          const user = row.original;
          if (!user.id) return null;

          return (
            <div className="flex justify-end">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="size-8 text-muted-foreground data-[state=open]:bg-muted"
                  >
                    <IconDotsVertical className="size-4" stroke={1.75} />
                    <span className="sr-only">Opciones</span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-40">
                  <DropdownMenuItem asChild>
                    <Link href={`/users/${user.id}/edit`}>
                      <IconEdit className="mr-2 size-4" stroke={1.75} />
                      Editar usuario
                    </Link>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          );
        },
      },
    ],
    [],
  );

  const table = useReactTable({
    data: users,
    columns,
    state: {
      globalFilter,
    },
    initialState: {
      pagination: {
        pageSize: 6,
      },
    },
    onGlobalFilterChange: setGlobalFilter,
    globalFilterFn: (row, _columnId, filterValue) => {
      const search = String(filterValue).toLowerCase().trim();
      if (!search) return true;

      const u = row.original;
      const fullName =
        `${u.first_names || ''} ${u.paternal_surname || ''} ${u.maternal_surname || ''}`.toLowerCase();
      const doc = u.document_number?.toLowerCase() ?? '';
      const email = u.email?.toLowerCase() ?? '';
      const role = getRoleLabel(u.role).toLowerCase();

      return (
        fullName.includes(search) ||
        doc.includes(search) ||
        email.includes(search) ||
        role.includes(search)
      );
    },
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  });

  const rows = table.getRowModel().rows;

  return (
    <Card>
      <CardHeader className="flex flex-col gap-3 pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <CardTitle className="text-base font-semibold sm:text-lg">Usuarios Recientes</CardTitle>
          <CardDescription className="text-xs sm:text-sm">
            Acceso rápido a los últimos integrantes registrados en la plataforma.
          </CardDescription>
        </div>

        <div className="flex items-center gap-2">
          <Button asChild variant="outline" size="sm" className="h-8 gap-1.5 text-xs">
            <Link href="/users/create">
              <IconUserPlus className="size-3.5" stroke={2} />
              <span>Nuevo</span>
            </Link>
          </Button>
          <Button asChild variant="secondary" size="sm" className="h-8 gap-1 text-xs">
            <Link href="/users">
              <span>Ver todos</span>
              <IconArrowUpRight className="size-3.5" stroke={2} />
            </Link>
          </Button>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Buscador rápido */}
        <div className="relative w-full">
          <IconSearch
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            stroke={1.75}
          />
          <Input
            type="search"
            value={globalFilter}
            onChange={(e) => setGlobalFilter(e.target.value)}
            placeholder="Filtrar usuarios por nombre, DNI, correo o rol..."
            className="h-9 w-full bg-background pr-9 pl-9 text-xs sm:text-sm"
          />
          {globalFilter && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => setGlobalFilter('')}
              className="absolute top-1/2 right-1 size-7 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              aria-label="Limpiar búsqueda"
            >
              <IconX className="size-3.5" stroke={2} />
            </Button>
          )}
        </div>

        <div className="overflow-hidden rounded-lg border border-border">
          <Table>
            <TableHeader className="bg-muted/70">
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
            <TableBody>
              {rows.length ? (
                rows.map((row) => (
                  <TableRow key={row.id}>
                    {row.getVisibleCells().map((cell) => (
                      <TableCell key={cell.id}>
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell
                    colSpan={columns.length}
                    className="h-24 text-center text-xs text-muted-foreground sm:text-sm"
                  >
                    No se encontraron usuarios.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>

        {/* Paginación compacta */}
        {table.getPageCount() > 1 && (
          <div className="flex items-center justify-between pt-1">
            <span className="text-xs text-muted-foreground">
              Página {table.getState().pagination.pageIndex + 1} de {table.getPageCount()}
            </span>
            <div className="flex items-center gap-1.5">
              <Button
                variant="outline"
                size="icon"
                className="size-8"
                onClick={() => table.previousPage()}
                disabled={!table.getCanPreviousPage()}
              >
                <span className="sr-only">Anterior</span>
                <IconChevronLeft className="size-4" stroke={1.75} />
              </Button>
              <Button
                variant="outline"
                size="icon"
                className="size-8"
                onClick={() => table.nextPage()}
                disabled={!table.getCanNextPage()}
              >
                <span className="sr-only">Siguiente</span>
                <IconChevronRight className="size-4" stroke={1.75} />
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
