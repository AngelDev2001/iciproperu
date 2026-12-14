'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { Controller, useFieldArray, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  IconArrowDown,
  IconArrowLeft,
  IconArrowUp,
  IconDeviceFloppy,
  IconPlus,
  IconTrash,
  IconX,
} from '@tabler/icons-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Field, FieldError, FieldLabel } from '@/components/ui/field';
import { FileUpload } from '@/components/shared';
import { Course, courseSchema } from '@/lib/validations/course';
import { isRequired } from '@/lib/form-utils';

export interface CategoryOption {
  id: string;
  name: string;
}

interface CourseFormProps {
  mode?: 'create' | 'edit';
  initialData?: Partial<Course>;
  categories?: CategoryOption[];
  onSubmit: (values: Course) => void;
  isPending: boolean;
}

export function CourseForm({
  mode = 'create',
  initialData,
  categories = [],
  onSubmit,
  isPending,
}: CourseFormProps) {
  const router = useRouter();
  const isEdit = mode === 'edit';

  const form = useForm<Course>({
    resolver: zodResolver(courseSchema) as any,
    defaultValues: {
      title: initialData?.title ?? '',
      course_code: initialData?.course_code ?? '',
      category_id: initialData?.category_id ?? null,
      description: initialData?.description ?? '',
      modality: initialData?.modality ?? 'online',
      modules:
        initialData?.modules && initialData.modules.length > 0
          ? initialData.modules.map((m, idx) => ({
              title: m.title,
              order: m.order ?? idx + 1,
            }))
          : [{ title: '', order: 1 }],
      image_url: initialData?.image_url ?? null,
      internal_observations: initialData?.internal_observations ?? '',
    },
  });

  const { handleSubmit, control } = form;

  const { fields, append, remove, move } = useFieldArray({
    control,
    name: 'modules',
  });

  return (
    <div className="w-full p-4 sm:p-6">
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
            {isEdit ? 'Editar Curso' : 'Crear Nuevo Curso'}
          </h1>
          <p className="text-xs text-muted-foreground sm:text-sm">
            {isEdit
              ? 'Actualiza los datos académicos, portada y estructura de módulos del programa.'
              : 'Configura los datos académicos y estructura los módulos del programa.'}
          </p>
        </div>
      </div>

      <form
        id="course-form"
        onSubmit={handleSubmit(onSubmit)}
        className="grid grid-cols-1 gap-5 sm:gap-6 lg:grid-cols-12 lg:items-start"
      >
        <div className="space-y-5 sm:space-y-6 lg:col-span-8">
          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="text-base font-semibold sm:text-lg">
                Información General
              </CardTitle>
              <CardDescription className="text-xs sm:text-sm">
                Identificación básica y modalidad de dictado del curso.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 sm:space-y-5">
              <Controller
                name="title"
                control={control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel
                      htmlFor={field.name}
                      className="text-xs sm:text-sm"
                      required={isRequired(courseSchema, field.name)}
                    >
                      Título del Curso
                    </FieldLabel>
                    <Input
                      {...field}
                      id={field.name}
                      className="text-sm"
                      aria-invalid={fieldState.invalid}
                      placeholder="Ej: Especialista en Sistemas Integrados de Gestión"
                    />
                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                  </Field>
                )}
              />

              {isEdit && initialData?.course_code && (
                <div className="flex items-center justify-between rounded-lg border border-border bg-muted/40 px-3.5 py-2.5">
                  <span className="text-xs font-medium text-muted-foreground">Código asignado</span>
                  <span className="rounded-md bg-secondary px-2.5 py-0.5 font-mono text-xs font-semibold text-primary">
                    {initialData.course_code}
                  </span>
                </div>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Controller
                  name="category_id"
                  control={control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel htmlFor={field.name} className="text-xs sm:text-sm">
                        Categoría
                      </FieldLabel>
                      <Select
                        name={field.name}
                        value={field.value ?? 'none'}
                        onValueChange={(val) => field.onChange(val === 'none' ? null : val)}
                      >
                        <SelectTrigger
                          id={field.name}
                          className="text-sm"
                          aria-invalid={fieldState.invalid}
                        >
                          <SelectValue placeholder="Selecciona una categoría" />
                        </SelectTrigger>
                        <SelectContent position="popper">
                          <SelectItem value="none" className="text-sm text-muted-foreground">
                            Sin categoría
                          </SelectItem>
                          {categories.map((cat) => (
                            <SelectItem key={cat.id} value={cat.id} className="text-sm">
                              {cat.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                    </Field>
                  )}
                />

                <Controller
                  name="modality"
                  control={control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel
                        htmlFor={field.name}
                        className="text-xs sm:text-sm"
                        required={isRequired(courseSchema, field.name)}
                      >
                        Modalidad
                      </FieldLabel>
                      <Select name={field.name} value={field.value} onValueChange={field.onChange}>
                        <SelectTrigger
                          id={field.name}
                          className="text-sm"
                          aria-invalid={fieldState.invalid}
                        >
                          <SelectValue placeholder="Selecciona una modalidad" />
                        </SelectTrigger>
                        <SelectContent position="popper">
                          <SelectItem value="online" className="text-sm">
                            Virtual
                          </SelectItem>
                          <SelectItem value="in_person" className="text-sm">
                            Presencial
                          </SelectItem>
                          <SelectItem value="hybrid" className="text-sm">
                            Híbrido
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
                      required={isRequired(courseSchema, field.name)}
                    >
                      Breve descripción
                    </FieldLabel>
                    <Textarea
                      {...field}
                      value={field.value ?? ''}
                      id={field.name}
                      rows={3}
                      className="resize-none text-sm"
                      aria-invalid={fieldState.invalid}
                      placeholder="Resumen comercial o académico que se mostrará en el catálogo..."
                    />
                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                  </Field>
                )}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-col gap-3 pb-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <CardTitle className="text-base font-semibold sm:text-lg">
                    Temario del Curso
                  </CardTitle>
                  <span className="rounded-md bg-secondary px-2 py-0.5 font-mono text-[11px] font-medium text-secondary-foreground sm:text-xs">
                    {fields.length} {fields.length === 1 ? 'módulo' : 'módulos'}
                  </span>
                </div>
                <CardDescription className="text-xs sm:text-sm">
                  Define y ordena las unidades temáticas del programa.
                </CardDescription>
              </div>

              <Button
                type="button"
                variant="secondary"
                size="sm"
                className="h-9 w-full shrink-0 gap-1.5 px-3.5 text-xs font-medium sm:w-auto sm:text-sm"
                onClick={() => append({ title: '', order: fields.length + 1 })}
              >
                <IconPlus className="size-4" stroke={2} />
                Agregar módulo
              </Button>
            </CardHeader>

            <CardContent className="space-y-3">
              <div className="max-h-110 space-y-2.5 overflow-y-auto pr-1">
                {fields.map((item, index) => (
                  <div
                    key={item.id}
                    className="group flex items-start gap-2 rounded-lg border border-border bg-muted/30 p-2 transition-colors focus-within:border-primary/40 focus-within:bg-background sm:p-2.5"
                  >
                    <div className="flex h-9 w-7 shrink-0 select-none items-center justify-center rounded-md bg-secondary font-mono text-[11px] font-semibold text-secondary-foreground sm:w-8 sm:text-xs">
                      {String(index + 1).padStart(2, '0')}
                    </div>

                    <div className="min-w-0 flex-1">
                      <Controller
                        name={`modules.${index}.title`}
                        control={control}
                        render={({ field, fieldState }) => (
                          <Field data-invalid={fieldState.invalid}>
                            <FieldLabel htmlFor={field.name} className="sr-only">
                              Título del módulo {index + 1}
                            </FieldLabel>
                            <Input
                              {...field}
                              id={field.name}
                              className="h-9 bg-background text-xs sm:text-sm"
                              aria-invalid={fieldState.invalid}
                              placeholder={`Ej: Módulo ${index + 1} - Fundamentos y normativa`}
                            />
                            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                          </Field>
                        )}
                      />
                    </div>

                    <div className="flex shrink-0 items-center gap-0.5 sm:gap-1">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-9 w-7 text-muted-foreground hover:text-foreground sm:w-8"
                        onClick={() => move(index, index - 1)}
                        disabled={index === 0}
                        aria-label="Subir módulo"
                        title="Subir módulo"
                      >
                        <IconArrowUp className="size-4" stroke={1.75} />
                      </Button>

                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-9 w-7 text-muted-foreground hover:text-foreground sm:w-8"
                        onClick={() => move(index, index + 1)}
                        disabled={index === fields.length - 1}
                        aria-label="Bajar módulo"
                        title="Bajar módulo"
                      >
                        <IconArrowDown className="size-4" stroke={1.75} />
                      </Button>

                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-9 w-7 text-muted-foreground hover:bg-destructive/10 hover:text-destructive sm:w-8"
                        onClick={() => remove(index)}
                        disabled={fields.length === 1}
                        aria-label="Eliminar módulo"
                        title="Eliminar módulo"
                      >
                        <IconTrash className="size-4" stroke={1.75} />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-5 sm:space-y-6 lg:col-span-4">
          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="text-base font-semibold sm:text-lg">
                Imagen de Portada
              </CardTitle>
              <CardDescription className="text-xs sm:text-sm">
                Recomendado 16:9 en formato JPG, PNG o WebP.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Controller
                name="image_url"
                control={control}
                render={({ field, fieldState }) => {
                  const isExistingUrl =
                    typeof field.value === 'string' && field.value.trim().length > 0;

                  return (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel htmlFor={field.name} className="sr-only">
                        Imagen de Portada
                      </FieldLabel>

                      {isExistingUrl ? (
                        <div className="space-y-2.5">
                          <div className="relative aspect-video w-full overflow-hidden rounded-lg border border-border bg-muted">
                            <img
                              src={field.value}
                              alt="Portada actual del curso"
                              className="size-full object-cover"
                            />
                            <Button
                              type="button"
                              variant="secondary"
                              size="sm"
                              onClick={() => field.onChange(null)}
                              className="absolute top-2 right-2 h-8 gap-1.5 border border-border/80 bg-background/90 px-2.5 text-xs shadow-xs backdrop-blur-xs hover:bg-destructive hover:text-destructive-foreground"
                            >
                              <IconX className="size-3.5" stroke={2} />
                              Cambiar imagen
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <FileUpload
                          accept="image/*"
                          multiple={false}
                          value={field.value instanceof File ? [field.value] : []}
                          onChange={(files) => {
                            field.onChange(files && files.length > 0 ? files[0] : null);
                          }}
                          error={fieldState.error?.message}
                        />
                      )}

                      {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                    </Field>
                  );
                }}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="text-base font-semibold sm:text-lg">Notas Internas</CardTitle>
              <CardDescription className="text-xs sm:text-sm">
                Visible solo para el equipo administrativo.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Controller
                name="internal_observations"
                control={control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor={field.name} className="sr-only">
                      Observaciones internas
                    </FieldLabel>
                    <Textarea
                      {...field}
                      value={field.value ?? ''}
                      id={field.name}
                      rows={4}
                      className="resize-none text-sm"
                      aria-invalid={fieldState.invalid}
                      placeholder="Requisitos previos, docente sugerido o notas de coordinación..."
                    />
                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                  </Field>
                )}
              />
            </CardContent>
          </Card>
        </div>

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
            className="h-10 w-full text-sm lg:w-auto lg:px-6"
            disabled={isPending}
          >
            <IconDeviceFloppy className="mr-2 size-4" stroke={2} />
            {isPending
              ? isEdit
                ? 'Actualizando...'
                : 'Guardando...'
              : isEdit
                ? 'Guardar Cambios'
                : 'Guardar Curso'}
          </Button>
        </div>
      </form>
    </div>
  );
}
