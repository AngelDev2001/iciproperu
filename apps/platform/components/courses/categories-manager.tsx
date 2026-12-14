'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import {
  IconArrowLeft,
  IconCircleCheckFilled,
  IconCircleDashed,
  IconDotsVertical,
  IconEdit,
  IconFolderPlus,
  IconPlus,
  IconSearch,
  IconTrash,
} from '@tabler/icons-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  saveCourseCategory,
  softDeleteCourseCategory,
  toggleCourseCategoryStatus,
  updateCourseCategory,
} from '@/app/actions/course-category-actions';

export interface CategoryRecord {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  is_active: boolean;
  created_at: string;
}

export function CategoriesManager({ initialData }: { initialData: CategoryRecord[] }) {
  const router = useRouter();
  const [search, setSearch] = React.useState('');
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [editingCategory, setEditingCategory] = React.useState<CategoryRecord | null>(null);
  const [name, setName] = React.useState('');
  const [description, setDescription] = React.useState('');
  const [isPending, startTransition] = React.useTransition();

  const filtered = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return initialData;
    return initialData.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        (c.description && c.description.toLowerCase().includes(q)),
    );
  }, [initialData, search]);

  const openCreate = () => {
    setEditingCategory(null);
    setName('');
    setDescription('');
    setDialogOpen(true);
  };

  const openEdit = (category: CategoryRecord) => {
    setEditingCategory(category);
    setName(category.name);
    setDescription(category.description ?? '');
    setDialogOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    startTransition(async () => {
      const res = editingCategory
        ? await updateCourseCategory(editingCategory.id, { name, description })
        : await saveCourseCategory({ name, description, is_active: true });

      if (res.success) {
        toast.success(editingCategory ? 'Categoría actualizada' : 'Categoría creada');
        setDialogOpen(false);
        router.refresh();
      } else {
        toast.error(res.error || 'Ocurrió un error');
      }
    });
  };

  const handleToggleStatus = (category: CategoryRecord) => {
    startTransition(async () => {
      const res = await toggleCourseCategoryStatus(category.id, !category.is_active);
      if (res.success) {
        toast.success(category.is_active ? 'Categoría desactivada' : 'Categoría activada');
        router.refresh();
      } else {
        toast.error(res.error || 'No se pudo cambiar el estado');
      }
    });
  };

  const handleDelete = (category: CategoryRecord) => {
    startTransition(async () => {
      const res = await softDeleteCourseCategory(category.id);
      if (res.success) {
        toast.success('Categoría eliminada');
        router.refresh();
      } else {
        toast.error(res.error || 'No se pudo eliminar');
      }
    });
  };

  return (
    <div className="space-y-6">
      {/* Cabecera */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3 sm:items-center">
          <Button asChild variant="outline" size="icon" className="size-9 shrink-0">
            <Link href="/courses" aria-label="Volver a cursos">
              <IconArrowLeft className="size-4" stroke={2} />
            </Link>
          </Button>
          <div>
            <h1 className="text-xl font-bold tracking-tight sm:text-2xl">Categorías de Cursos</h1>
            <p className="text-xs text-muted-foreground sm:text-sm">
              Organiza los programas académicos por áreas temáticas para el catálogo.
            </p>
          </div>
        </div>

        <Button onClick={openCreate} className="gap-1.5">
          <IconPlus className="size-4" stroke={2} />
          <span>Nueva Categoría</span>
        </Button>
      </div>

      {/* Buscador */}
      <div className="relative">
        <IconSearch
          className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
          stroke={1.75}
        />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar categoría por nombre o descripción..."
          className="pl-9 text-sm"
        />
      </div>

      {/* Tabla */}
      <div className="overflow-hidden rounded-xl border border-border bg-card">
        <Table>
          <TableHeader className="bg-muted/70">
            <TableRow>
              <TableHead>Nombre</TableHead>
              <TableHead>Descripción</TableHead>
              <TableHead>Estado</TableHead>
              <TableHead className="w-12 text-right" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.length > 0 ? (
              filtered.map((cat) => (
                <TableRow key={cat.id}>
                  <TableCell className="font-medium text-foreground">{cat.name}</TableCell>
                  <TableCell className="max-w-md truncate text-xs text-muted-foreground sm:text-sm">
                    {cat.description || '—'}
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className="gap-1.5 px-2.5 py-0.5">
                      {cat.is_active ? (
                        <>
                          <IconCircleCheckFilled className="size-3.5 text-success" />
                          <span>Activa</span>
                        </>
                      ) : (
                        <>
                          <IconCircleDashed className="size-3.5 text-muted-foreground" />
                          <span>Inactiva</span>
                        </>
                      )}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="size-8">
                          <IconDotsVertical className="size-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => openEdit(cat)}>
                          <IconEdit className="mr-2 size-4" />
                          Editar
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleToggleStatus(cat)}>
                          {cat.is_active ? 'Desactivar' : 'Activar'}
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => handleDelete(cat)}
                          className="text-destructive focus:text-destructive"
                        >
                          <IconTrash className="mr-2 size-4" />
                          Eliminar
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={4} className="h-28 text-center text-sm text-muted-foreground">
                  <div className="flex flex-col items-center gap-2">
                    <IconFolderPlus className="size-6 text-muted-foreground/70" />
                    <span>No hay categorías registradas todavía.</span>
                  </div>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* Modal Crear / Editar */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingCategory ? 'Editar Categoría' : 'Nueva Categoría'}</DialogTitle>
            <DialogDescription>
              Define el nombre y una breve descripción del área temática.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSave} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium sm:text-sm">Nombre *</label>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ej: Derecho y Ciencias Forenses"
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium sm:text-sm">Descripción</label>
              <Textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
                className="resize-none"
                placeholder="Breve resumen de los cursos agrupados en esta categoría..."
              />
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setDialogOpen(false)}
                disabled={isPending}
              >
                Cancelar
              </Button>
              <Button type="submit" disabled={isPending}>
                {isPending ? 'Guardando...' : 'Guardar'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
