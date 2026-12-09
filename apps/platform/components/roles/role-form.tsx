'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  IconArrowLeft,
  IconBook,
  IconCheck,
  IconChecks,
  IconClipboardCheck,
  IconDeviceFloppy,
  IconFileCertificate,
  IconLoader2,
  IconSearch,
  IconShieldCheck,
  IconShieldPlus,
  IconTrash,
  IconUsers,
  IconX,
} from '@tabler/icons-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Field, FieldError, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import { isRequired } from '@/lib/form-utils';
import {
  PERMISSION_MODULES,
  PermissionModuleDefinition,
  RoleFormValues,
  roleSchema,
} from '@/lib/validations/role';

const MODULE_ICONS: Record<string, React.ComponentType<{ className?: string; stroke?: number }>> = {
  users: IconUsers,
  roles: IconShieldCheck,
  courses: IconBook,
  certificates: IconFileCertificate,
  attendances: IconClipboardCheck,
};

interface RoleFormProps {
  mode?: 'create' | 'edit';
  initialData?: Partial<RoleFormValues> | null;
  onSubmit: (values: RoleFormValues) => void;
  isPending: boolean;
}

export function RoleForm({ mode = 'create', initialData, onSubmit, isPending }: RoleFormProps) {
  const router = useRouter();
  const isEdit = mode === 'edit';
  const [moduleFilter, setModuleFilter] = React.useState('');

  const form = useForm<RoleFormValues>({
    resolver: zodResolver(roleSchema) as any,
    defaultValues: {
      name: initialData?.name ?? '',
      description: initialData?.description ?? '',
      status: initialData?.status ?? 'active',
      permissions: initialData?.permissions ?? {},
    },
  });

  const { handleSubmit, control, watch, setValue, formState } = form;
  const permissions = watch('permissions') ?? {};

  // Conteo global de permisos seleccionados
  const totalAvailablePermissions = React.useMemo(
    () => PERMISSION_MODULES.reduce((acc, mod) => acc + mod.options.length, 0),
    [],
  );

  const totalSelectedPermissions = React.useMemo(
    () =>
      Object.values(permissions).reduce(
        (acc, list) => acc + (Array.isArray(list) ? list.length : 0),
        0,
      ),
    [permissions],
  );

  const toggleSinglePermission = (moduleKey: string, optionKey: string, checked: boolean) => {
    const currentList = permissions[moduleKey] ?? [];
    const nextList = checked
      ? Array.from(new Set([...currentList, optionKey]))
      : currentList.filter((item) => item !== optionKey);

    setValue(
      'permissions',
      {
        ...permissions,
        [moduleKey]: nextList,
      },
      { shouldValidate: true, shouldDirty: true },
    );
  };

  const toggleAllInModule = (mod: PermissionModuleDefinition, checked: boolean) => {
    const nextList = checked ? mod.options.map((o) => o.key) : [];
    setValue(
      'permissions',
      {
        ...permissions,
        [mod.key]: nextList,
      },
      { shouldValidate: true, shouldDirty: true },
    );
  };

  const handleSelectAllGlobal = () => {
    const allMap: Record<string, string[]> = {};
    PERMISSION_MODULES.forEach((mod) => {
      allMap[mod.key] = mod.options.map((o) => o.key);
    });
    setValue('permissions', allMap, { shouldValidate: true, shouldDirty: true });
  };

  const handleClearAllGlobal = () => {
    setValue('permissions', {}, { shouldValidate: true, shouldDirty: true });
  };

  const filteredModules = React.useMemo(() => {
    const query = moduleFilter.trim().toLowerCase();
    if (!query) return PERMISSION_MODULES;

    return PERMISSION_MODULES.filter(
      (mod) =>
        mod.title.toLowerCase().includes(query) ||
        mod.description.toLowerCase().includes(query) ||
        mod.options.some((opt) => opt.label.toLowerCase().includes(query)),
    );
  }, [moduleFilter]);

  const permissionsErrorMessage =
    typeof formState.errors.permissions?.message === 'string'
      ? formState.errors.permissions.message
      : undefined;

  return (
    <div className="w-full p-4 sm:p-6">
      {/* Encabezado */}
      <div className="mb-6 flex items-start gap-3 sm:items-center sm:gap-4">
        <Button
          type="button"
          variant="outline"
          size="icon"
          className="mt-0.5 size-9 shrink-0 rounded-lg border-border bg-card shadow-xs hover:bg-accent hover:text-accent-foreground sm:mt-0 sm:size-10"
          onClick={() => router.back()}
          aria-label="Volver"
        >
          <IconArrowLeft className="size-4 sm:size-5" stroke={2} />
        </Button>

        <div className="min-w-0 space-y-0.5 sm:space-y-1">
          <h1 className="text-lg font-semibold tracking-tight sm:text-xl md:text-2xl">
            {isEdit ? 'Editar Rol y Permisos' : 'Crear Nuevo Rol'}
          </h1>
          <p className="text-xs text-muted-foreground sm:text-sm">
            {isEdit
              ? 'Actualiza el nombre, estado y los niveles de acceso asignados a este cargo.'
              : 'Configura un cargo institucional y define los permisos por cada módulo.'}
          </p>
        </div>
      </div>

      <form
        id="role-form"
        onSubmit={handleSubmit(onSubmit)}
        className="grid grid-cols-1 gap-5 sm:gap-6 lg:grid-cols-12 lg:items-start"
      >
        {/* Columna Principal */}
        <div className="space-y-5 sm:space-y-6 lg:col-span-8">
          {/* Información Básica */}
          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="text-base font-semibold sm:text-lg">
                Información Básica
              </CardTitle>
              <CardDescription className="text-xs sm:text-sm">
                Identificación del cargo y alcance general dentro de la organización.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 sm:space-y-5">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <Controller
                    name="name"
                    control={control}
                    render={({ field, fieldState }) => (
                      <Field data-invalid={fieldState.invalid}>
                        <FieldLabel
                          htmlFor={field.name}
                          className="text-xs sm:text-sm"
                          required={isRequired(roleSchema, field.name)}
                        >
                          Nombre del Rol
                        </FieldLabel>
                        <Input
                          {...field}
                          id={field.name}
                          className="text-sm"
                          aria-invalid={fieldState.invalid}
                          placeholder="Ej: Promotor de Ventas / Coordinador Académico"
                        />
                        {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                      </Field>
                    )}
                  />
                </div>

                <Controller
                  name="status"
                  control={control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel htmlFor={field.name} className="text-xs sm:text-sm" required>
                        Estado
                      </FieldLabel>
                      <Select name={field.name} value={field.value} onValueChange={field.onChange}>
                        <SelectTrigger
                          id={field.name}
                          className="text-sm"
                          aria-invalid={fieldState.invalid}
                        >
                          <SelectValue placeholder="Estado" />
                        </SelectTrigger>
                        <SelectContent position="popper">
                          <SelectItem value="active" className="text-sm">
                            Activo
                          </SelectItem>
                          <SelectItem value="inactive" className="text-sm">
                            Inactivo
                          </SelectItem>
                        </SelectContent>
                      </Select>
                      {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                    </Field>
                  )}
                />
              </div>

              <Controller
                name="description"
                control={control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel
                      htmlFor={field.name}
                      className="text-xs sm:text-sm"
                      required={isRequired(roleSchema, field.name)}
                    >
                      Descripción de funciones
                    </FieldLabel>
                    <Textarea
                      {...field}
                      id={field.name}
                      rows={3}
                      className="resize-none text-sm"
                      aria-invalid={fieldState.invalid}
                      placeholder="Describe las responsabilidades y nivel de autonomía de este rol..."
                    />
                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                  </Field>
                )}
              />
            </CardContent>
          </Card>

          {/* Matriz de Accesos Interactiva */}
          <Card>
            <CardHeader className="space-y-4 pb-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <CardTitle className="text-base font-semibold sm:text-lg">
                      Matriz de Accesos
                    </CardTitle>
                    <Badge variant="secondary" className="text-xs tabular-nums">
                      {totalSelectedPermissions} / {totalAvailablePermissions} activos
                    </Badge>
                  </div>
                  <CardDescription className="text-xs sm:text-sm">
                    Activa los permisos individuales o habilita un módulo completo con un clic.
                  </CardDescription>
                </div>

                {/* Acciones masivas */}
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={handleSelectAllGlobal}
                    disabled={totalSelectedPermissions === totalAvailablePermissions}
                    className="h-8 gap-1.5 text-xs"
                  >
                    <IconChecks className="size-3.5" stroke={2} />
                    <span>Marcar todo</span>
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleClearAllGlobal}
                    disabled={totalSelectedPermissions === 0}
                    className="h-8 gap-1.5 text-xs"
                  >
                    <IconTrash className="size-3.5" stroke={1.75} />
                    <span>Limpiar</span>
                  </Button>
                </div>
              </div>

              {/* Filtro rápido de módulos */}
              <div className="relative w-full">
                <IconSearch
                  className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                  stroke={1.75}
                />
                <Input
                  type="text"
                  value={moduleFilter}
                  onChange={(e) => setModuleFilter(e.target.value)}
                  placeholder="Filtrar módulo o permiso (ej. Certificados, Aprobar, Crear)..."
                  className="h-9 w-full bg-background pr-9 pl-9 text-xs sm:text-sm"
                />
                {moduleFilter && (
                  <button
                    type="button"
                    onClick={() => setModuleFilter('')}
                    className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-0.5 text-muted-foreground hover:bg-muted hover:text-foreground"
                    aria-label="Limpiar filtro"
                  >
                    <IconX className="size-3.5" stroke={2} />
                  </button>
                )}
              </div>

              {permissionsErrorMessage && (
                <p className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs font-medium text-destructive">
                  {permissionsErrorMessage}
                </p>
              )}
            </CardHeader>

            <CardContent className="space-y-4">
              {filteredModules.length > 0 ? (
                filteredModules.map((mod) => {
                  const Icon = MODULE_ICONS[mod.key] ?? IconShieldCheck;
                  const selectedInModule = permissions[mod.key] ?? [];
                  const isAllSelected =
                    mod.options.length > 0 && selectedInModule.length === mod.options.length;
                  const hasAnySelected = selectedInModule.length > 0;

                  return (
                    <div
                      key={mod.key}
                      className={cn(
                        'rounded-xl border transition-colors',
                        hasAnySelected
                          ? 'border-primary/35 bg-primary/[0.02]'
                          : 'border-border bg-muted/15',
                      )}
                    >
                      {/* Cabecera del Módulo */}
                      <div className="flex flex-col gap-3 border-b border-border/70 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-start gap-3">
                          <div
                            className={cn(
                              'mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg border transition-colors',
                              hasAnySelected
                                ? 'border-primary/25 bg-primary/10 text-primary'
                                : 'border-border bg-background text-muted-foreground',
                            )}
                          >
                            <Icon className="size-4.5" stroke={1.85} />
                          </div>
                          <div className="space-y-0.5">
                            <div className="flex items-center gap-2">
                              <h3 className="text-sm font-semibold text-foreground">{mod.title}</h3>
                              <span className="rounded bg-secondary px-1.5 py-0.5 text-[11px] font-medium tabular-nums text-secondary-foreground">
                                {selectedInModule.length}/{mod.options.length}
                              </span>
                            </div>
                            <p className="text-xs text-muted-foreground">{mod.description}</p>
                          </div>
                        </div>

                        {/* Switch maestro del módulo */}
                        <label className="flex cursor-pointer items-center justify-between gap-2.5 self-end rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-medium select-none sm:self-auto">
                          <span className="text-muted-foreground">Acceso total</span>
                          <Switch
                            checked={isAllSelected}
                            onCheckedChange={(checked) => toggleAllInModule(mod, checked)}
                            aria-label={`Activar todos los permisos de ${mod.title}`}
                          />
                        </label>
                      </div>

                      {/* Grid de permisos clicables */}
                      <div className="grid grid-cols-1 gap-2.5 p-3.5 sm:grid-cols-2">
                        {mod.options.map((opt) => {
                          const isChecked = selectedInModule.includes(opt.key);
                          const switchId = `perm-${mod.key}-${opt.key}`;

                          return (
                            <label
                              key={opt.key}
                              htmlFor={switchId}
                              className={cn(
                                'flex cursor-pointer items-center justify-between gap-3 rounded-lg border p-3 transition-all select-none',
                                isChecked
                                  ? 'border-primary/45 bg-card shadow-2xs'
                                  : 'border-border/80 bg-background/70 hover:border-border hover:bg-card',
                              )}
                            >
                              <div className="min-w-0 space-y-0.5">
                                <div className="flex items-center gap-1.5">
                                  <span className="text-xs font-semibold text-foreground sm:text-sm">
                                    {opt.label}
                                  </span>
                                  {isChecked && (
                                    <IconCheck
                                      className="size-3.5 shrink-0 text-primary"
                                      stroke={2.5}
                                    />
                                  )}
                                </div>
                                <p className="line-clamp-1 text-[11px] text-muted-foreground">
                                  {opt.description}
                                </p>
                              </div>

                              <Switch
                                id={switchId}
                                checked={isChecked}
                                onCheckedChange={(checked) =>
                                  toggleSinglePermission(mod.key, opt.key, checked)
                                }
                              />
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="flex h-28 items-center justify-center rounded-lg border border-dashed border-border text-xs text-muted-foreground sm:text-sm">
                  No se encontraron módulos para &ldquo;{moduleFilter}&rdquo;
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Columna Lateral: Resumen de permisos */}
        <div className="space-y-5 sm:space-y-6 lg:col-span-4">
          <Card className="lg:sticky lg:top-6">
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-semibold sm:text-lg">
                Resumen de Privilegios
              </CardTitle>
              <CardDescription className="text-xs sm:text-sm">
                Vista consolidada de los accesos otorgados a este rol.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Barra de progreso visual */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">Cobertura del sistema</span>
                  <span className="font-semibold tabular-nums text-foreground">
                    {Math.round((totalSelectedPermissions / totalAvailablePermissions) * 100)}%
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-primary transition-all duration-300"
                    style={{
                      width: `${(totalSelectedPermissions / totalAvailablePermissions) * 100}%`,
                    }}
                  />
                </div>
              </div>

              {/* Desglose por módulo */}
              <div className="space-y-2 border-t border-border pt-3">
                {PERMISSION_MODULES.map((mod) => {
                  const activeKeys = permissions[mod.key] ?? [];
                  const activeLabels = mod.options
                    .filter((o) => activeKeys.includes(o.key))
                    .map((o) => o.label);

                  return (
                    <div
                      key={mod.key}
                      className="rounded-lg border border-border/70 bg-muted/25 p-2.5 text-xs"
                    >
                      <div className="flex items-center justify-between font-medium">
                        <span className="text-foreground">{mod.title}</span>
                        <span className="tabular-nums text-muted-foreground">
                          {activeLabels.length}/{mod.options.length}
                        </span>
                      </div>
                      {activeLabels.length > 0 ? (
                        <div className="mt-1.5 flex flex-wrap gap-1">
                          {activeLabels.map((lbl) => (
                            <Badge
                              key={lbl}
                              variant="secondary"
                              className="px-1.5 py-0 text-[10px] font-medium"
                            >
                              {lbl}
                            </Badge>
                          ))}
                        </div>
                      ) : (
                        <p className="mt-1 text-[11px] text-muted-foreground">Sin acceso</p>
                      )}
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Barra de acciones inferior */}
        <div className="flex flex-col-reverse gap-3 border-t border-border pt-5 sm:flex-row lg:col-span-12 lg:justify-end">
          <Button
            variant="outline"
            type="button"
            className="h-10 w-full text-sm lg:w-auto lg:px-6"
            disabled={isPending}
            onClick={() => router.back()}
          >
            Cancelar
          </Button>
          <Button
            type="submit"
            disabled={isPending}
            className="h-10 w-full gap-2 text-sm lg:w-auto lg:px-6"
          >
            {isPending ? (
              <>
                <IconLoader2 className="size-4 animate-spin" stroke={2} />
                {isEdit ? 'Guardando cambios...' : 'Creando rol...'}
              </>
            ) : isEdit ? (
              <>
                <IconDeviceFloppy className="size-4" stroke={2} />
                Guardar Cambios
              </>
            ) : (
              <>
                <IconShieldPlus className="size-4" stroke={2} />
                Guardar Rol
              </>
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}
