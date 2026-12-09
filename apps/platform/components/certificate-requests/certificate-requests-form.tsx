'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { Controller, useFieldArray, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  IconArrowLeft,
  IconDeviceFloppy,
  IconLoader2,
  IconPlus,
  IconRefresh,
  IconSend,
  IconTrash,
} from '@tabler/icons-react';
import { toast } from 'sonner';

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
import { getActiveCourses, getCourseModules } from '@/app/actions/course-actions';
import { type Certificate, certificateSchema } from '@/lib/validations/certificate';
import { isRequired } from '@/lib/form-utils';

interface CertificateRequestFormProps {
  mode?: 'create' | 'edit';
  initialData?: Partial<Certificate>;
  onSubmit: (values: Certificate) => void;
  isPending: boolean;
}

const generateRandomScore = () => Math.floor(Math.random() * (18 - 15 + 1)) + 15;

export function CertificateRequestForm({
  mode = 'create',
  initialData,
  onSubmit,
  isPending,
}: CertificateRequestFormProps) {
  const router = useRouter();
  const isEdit = mode === 'edit';

  const [courses, setCourses] = React.useState<{ id: string; title: string }[]>([]);
  const [isLoadingCourses, setIsLoadingCourses] = React.useState(true);
  const [isLoadingModules, setIsLoadingModules] = React.useState(false);

  React.useEffect(() => {
    let active = true;

    async function loadCourses() {
      try {
        const data = await getActiveCourses();
        if (active) {
          setCourses(data ?? []);
        }
      } catch {
        if (active) {
          toast.error('Error al cargar la lista de cursos');
        }
      } finally {
        if (active) {
          setIsLoadingCourses(false);
        }
      }
    }

    loadCourses();
    return () => {
      active = false;
    };
  }, []);

  const form = useForm<Certificate>({
    resolver: zodResolver(certificateSchema) as any,
    defaultValues: {
      status: initialData?.status ?? 'pending',
      document_type: initialData?.document_type ?? 'DNI',
      document_number: initialData?.document_number ?? '',
      first_names: initialData?.first_names ?? '',
      paternal_surname: initialData?.paternal_surname ?? '',
      maternal_surname: initialData?.maternal_surname ?? '',
      email: initialData?.email ?? '',
      phone_prefix: initialData?.phone_prefix ?? '+51',
      phone_number: initialData?.phone_number ?? '',
      course_id: initialData?.course_id ?? '',
      course_name: initialData?.course_name ?? '',
      course_hours: initialData?.course_hours ?? 40,
      grades_snapshot: initialData?.grades_snapshot ?? [],
      internal_observations: initialData?.internal_observations ?? '',
      certificate_code: initialData?.certificate_code ?? null,
      approved_by: initialData?.approved_by ?? null,
      approved_at: initialData?.approved_at ?? null,
      approval_comment: initialData?.approval_comment ?? null,
    },
  });

  const { handleSubmit, control, setValue, getValues } = form;

  const { fields, replace, append, remove } = useFieldArray({
    control,
    name: 'grades_snapshot',
  });

  const handleCourseSelect = async (courseId: string) => {
    const selectedCourse = courses.find((c) => c.id === courseId);
    if (!selectedCourse) return;

    setValue('course_id', courseId, { shouldValidate: true });
    setValue('course_name', selectedCourse.title, { shouldValidate: true });
    setIsLoadingModules(true);

    try {
      const modules = await getCourseModules(courseId);

      const autoGrades = (modules ?? []).map((mod) => ({
        topic: mod.title,
        score: generateRandomScore(),
      }));

      replace(autoGrades);

      if (autoGrades.length > 0) {
        toast.info(`${autoGrades.length} temas cargados automáticamente`);
      } else {
        toast.warning('Este curso no tiene módulos registrados; puedes agregarlos manualmente');
      }
    } catch {
      toast.error('Error al cargar el temario del curso');
    } finally {
      setIsLoadingModules(false);
    }
  };

  const handleRegenerateScores = () => {
    const current = getValues('grades_snapshot');
    if (!current || current.length === 0) return;

    replace(
      current.map((item) => ({
        ...item,
        score: generateRandomScore(),
      })),
    );
    toast.info('Notas aleatorias regeneradas (15 - 18)');
  };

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
            {isEdit ? 'Editar Solicitud de Certificado' : 'Crear Nueva Solicitud'}
          </h1>
          <p className="text-xs text-muted-foreground sm:text-sm">
            {isEdit
              ? 'Actualiza los datos del alumno, curso asignado y calificaciones registradas.'
              : 'Registra los datos del alumno. El temario y notas se generarán automáticamente al elegir el curso.'}
          </p>
        </div>
      </div>

      <form
        id="certificate-request-form"
        onSubmit={handleSubmit(onSubmit)}
        className="grid grid-cols-1 gap-5 sm:gap-6 lg:grid-cols-12 lg:items-start"
      >
        {/* Columna Principal */}
        <div className="space-y-5 sm:space-y-6 lg:col-span-8">
          {/* Información del Estudiante */}
          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="text-base font-semibold sm:text-lg">
                Información del Estudiante
              </CardTitle>
              <CardDescription className="text-xs sm:text-sm">
                Documento de identidad y nombres completos tal como aparecerán en el certificado.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 sm:space-y-5">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <Controller
                  name="document_type"
                  control={control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel
                        htmlFor={field.name}
                        className="text-xs sm:text-sm"
                        required={isRequired(certificateSchema, field.name)}
                      >
                        Tipo de Documento
                      </FieldLabel>
                      <Select name={field.name} value={field.value} onValueChange={field.onChange}>
                        <SelectTrigger
                          id={field.name}
                          className="text-sm"
                          aria-invalid={fieldState.invalid}
                        >
                          <SelectValue placeholder="Selecciona tipo" />
                        </SelectTrigger>
                        <SelectContent position="popper">
                          <SelectItem value="DNI" className="text-sm">
                            DNI
                          </SelectItem>
                          <SelectItem value="CE" className="text-sm">
                            Carnet de Extranjería
                          </SelectItem>
                          <SelectItem value="PASSPORT" className="text-sm">
                            Pasaporte
                          </SelectItem>
                        </SelectContent>
                      </Select>
                      {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                    </Field>
                  )}
                />

                <div className="sm:col-span-2">
                  <Controller
                    name="document_number"
                    control={control}
                    render={({ field, fieldState }) => (
                      <Field data-invalid={fieldState.invalid}>
                        <FieldLabel
                          htmlFor={field.name}
                          className="text-xs sm:text-sm"
                          required={isRequired(certificateSchema, field.name)}
                        >
                          Número de Documento
                        </FieldLabel>
                        <Input
                          {...field}
                          id={field.name}
                          className="font-mono text-sm"
                          aria-invalid={fieldState.invalid}
                          placeholder="Ej: 74859612"
                        />
                        {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                      </Field>
                    )}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <Controller
                  name="first_names"
                  control={control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel
                        htmlFor={field.name}
                        className="text-xs sm:text-sm"
                        required={isRequired(certificateSchema, field.name)}
                      >
                        Nombres
                      </FieldLabel>
                      <Input
                        {...field}
                        id={field.name}
                        className="text-sm"
                        aria-invalid={fieldState.invalid}
                        placeholder="Ej: Juan Carlos"
                      />
                      {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                    </Field>
                  )}
                />

                <Controller
                  name="paternal_surname"
                  control={control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel
                        htmlFor={field.name}
                        className="text-xs sm:text-sm"
                        required={isRequired(certificateSchema, field.name)}
                      >
                        Apellido Paterno
                      </FieldLabel>
                      <Input
                        {...field}
                        id={field.name}
                        className="text-sm"
                        aria-invalid={fieldState.invalid}
                        placeholder="Ej: Pérez"
                      />
                      {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                    </Field>
                  )}
                />

                <Controller
                  name="maternal_surname"
                  control={control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel
                        htmlFor={field.name}
                        className="text-xs sm:text-sm"
                        required={isRequired(certificateSchema, field.name)}
                      >
                        Apellido Materno
                      </FieldLabel>
                      <Input
                        {...field}
                        id={field.name}
                        className="text-sm"
                        aria-invalid={fieldState.invalid}
                        placeholder="Ej: Gómez"
                      />
                      {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                    </Field>
                  )}
                />
              </div>
            </CardContent>
          </Card>

          {/* Información de Contacto */}
          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="text-base font-semibold sm:text-lg">
                Información de Contacto
              </CardTitle>
              <CardDescription className="text-xs sm:text-sm">
                Canales para envío de notificaciones y entrega digital del certificado.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Controller
                  name="email"
                  control={control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel
                        htmlFor={field.name}
                        className="text-xs sm:text-sm"
                        required={isRequired(certificateSchema, field.name)}
                      >
                        Correo Electrónico
                      </FieldLabel>
                      <Input
                        {...field}
                        id={field.name}
                        type="email"
                        className="text-sm"
                        aria-invalid={fieldState.invalid}
                        placeholder="ejemplo@correo.com"
                      />
                      {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                    </Field>
                  )}
                />

                <div className="flex items-start gap-2">
                  <div className="w-20 shrink-0 sm:w-24">
                    <Controller
                      name="phone_prefix"
                      control={control}
                      render={({ field, fieldState }) => (
                        <Field data-invalid={fieldState.invalid}>
                          <FieldLabel htmlFor={field.name} className="text-xs sm:text-sm">
                            Prefijo
                          </FieldLabel>
                          <Input
                            {...field}
                            id={field.name}
                            readOnly
                            className="bg-muted/50 text-center font-mono text-sm"
                          />
                        </Field>
                      )}
                    />
                  </div>

                  <div className="min-w-0 flex-1">
                    <Controller
                      name="phone_number"
                      control={control}
                      render={({ field, fieldState }) => (
                        <Field data-invalid={fieldState.invalid}>
                          <FieldLabel
                            htmlFor={field.name}
                            className="text-xs sm:text-sm"
                            required={isRequired(certificateSchema, field.name)}
                          >
                            Número de Celular
                          </FieldLabel>
                          <Input
                            {...field}
                            id={field.name}
                            type="tel"
                            className="font-mono text-sm"
                            aria-invalid={fieldState.invalid}
                            placeholder="999888777"
                          />
                          {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                        </Field>
                      )}
                    />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Detalles Académicos y Temario */}
          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="text-base font-semibold sm:text-lg">
                Detalles Académicos y Calificaciones
              </CardTitle>
              <CardDescription className="text-xs sm:text-sm">
                Selecciona el programa académico para cargar los módulos y ajustar las notas.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
                <div className="sm:col-span-3">
                  <Controller
                    name="course_id"
                    control={control}
                    render={({ field, fieldState }) => (
                      <Field data-invalid={fieldState.invalid}>
                        <FieldLabel
                          htmlFor={field.name}
                          className="text-xs sm:text-sm"
                          required={isRequired(certificateSchema, field.name)}
                        >
                          Curso / Programa
                        </FieldLabel>
                        <Select
                          name={field.name}
                          value={field.value}
                          onValueChange={handleCourseSelect}
                          disabled={isLoadingCourses || isLoadingModules}
                        >
                          <SelectTrigger
                            id={field.name}
                            className="text-sm"
                            aria-invalid={fieldState.invalid}
                          >
                            <SelectValue
                              placeholder={
                                isLoadingCourses
                                  ? 'Cargando cursos...'
                                  : 'Selecciona un curso para cargar temas...'
                              }
                            />
                          </SelectTrigger>
                          <SelectContent position="popper">
                            {courses.map((course) => (
                              <SelectItem key={course.id} value={course.id} className="text-sm">
                                {course.title}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                      </Field>
                    )}
                  />
                </div>

                <div className="sm:col-span-1">
                  <Controller
                    name="course_hours"
                    control={control}
                    render={({ field, fieldState }) => (
                      <Field data-invalid={fieldState.invalid}>
                        <FieldLabel
                          htmlFor={field.name}
                          className="text-xs sm:text-sm"
                          required={isRequired(certificateSchema, field.name)}
                        >
                          Horas Lectivas
                        </FieldLabel>
                        <Input
                          id={field.name}
                          type="number"
                          min={1}
                          value={field.value ?? ''}
                          onChange={(e) => {
                            const val = e.target.value;
                            field.onChange(val === '' ? '' : Number(val));
                          }}
                          className="font-mono text-sm"
                          aria-invalid={fieldState.invalid}
                        />
                        {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                      </Field>
                    )}
                  />
                </div>
              </div>

              {/* Bloque de Temario y Notas */}
              <div className="space-y-3 border-t border-border pt-4">
                <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-semibold sm:text-sm">
                      Temario y Notas Evaluadas
                    </span>
                    <span className="rounded-md bg-secondary px-2 py-0.5 font-mono text-[11px] font-medium text-secondary-foreground sm:text-xs">
                      {fields.length} {fields.length === 1 ? 'tema' : 'temas'}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {fields.length > 0 && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="h-8 gap-1.5 px-2.5 text-xs"
                        onClick={handleRegenerateScores}
                      >
                        <IconRefresh className="size-3.5" stroke={1.75} />
                        Regenerar notas
                      </Button>
                    )}
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      className="h-8 gap-1.5 px-3 text-xs font-medium"
                      onClick={() => append({ topic: '', score: generateRandomScore() })}
                    >
                      <IconPlus className="size-3.5" stroke={2} />
                      Agregar tema
                    </Button>
                  </div>
                </div>

                {isLoadingModules ? (
                  <div className="flex h-28 items-center justify-center gap-2 rounded-lg border border-dashed border-border bg-muted/20 text-xs text-muted-foreground sm:text-sm">
                    <IconLoader2 className="size-4 animate-spin text-primary" />
                    Cargando módulos del curso...
                  </div>
                ) : fields.length > 0 ? (
                  <div className="max-h-96 space-y-2 overflow-y-auto pr-1">
                    {fields.map((item, index) => (
                      <div
                        key={item.id}
                        className="flex items-start gap-2 rounded-lg border border-border bg-muted/30 p-2 transition-colors focus-within:border-primary/40 focus-within:bg-background sm:p-2.5"
                      >
                        <div className="flex h-9 w-7 shrink-0 select-none items-center justify-center rounded-md bg-secondary font-mono text-[11px] font-semibold text-secondary-foreground sm:w-8 sm:text-xs">
                          {String(index + 1).padStart(2, '0')}
                        </div>

                        <div className="min-w-0 flex-1">
                          <Controller
                            name={`grades_snapshot.${index}.topic`}
                            control={control}
                            render={({ field, fieldState }) => (
                              <Field data-invalid={fieldState.invalid}>
                                <FieldLabel htmlFor={field.name} className="sr-only">
                                  Tema {index + 1}
                                </FieldLabel>
                                <Input
                                  {...field}
                                  id={field.name}
                                  className="h-9 bg-background text-xs sm:text-sm"
                                  aria-invalid={fieldState.invalid}
                                  placeholder={`Nombre del tema ${index + 1}`}
                                />
                                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                              </Field>
                            )}
                          />
                        </div>

                        <div className="w-20 shrink-0 sm:w-24">
                          <Controller
                            name={`grades_snapshot.${index}.score`}
                            control={control}
                            render={({ field, fieldState }) => (
                              <Field data-invalid={fieldState.invalid}>
                                <FieldLabel htmlFor={field.name} className="sr-only">
                                  Nota tema {index + 1}
                                </FieldLabel>
                                <Input
                                  id={field.name}
                                  type="number"
                                  min={0}
                                  max={20}
                                  step={1}
                                  value={field.value ?? ''}
                                  onChange={(e) => {
                                    const val = e.target.value;
                                    field.onChange(val === '' ? '' : Number(val));
                                  }}
                                  className="h-9 bg-background text-center font-mono text-xs font-semibold sm:text-sm"
                                  aria-invalid={fieldState.invalid}
                                />
                                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                              </Field>
                            )}
                          />
                        </div>

                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="h-9 w-8 shrink-0 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                          onClick={() => remove(index)}
                          aria-label={`Eliminar tema ${index + 1}`}
                          title="Eliminar tema"
                        >
                          <IconTrash className="size-4" stroke={1.75} />
                        </Button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="flex h-24 items-center justify-center rounded-lg border border-dashed border-border bg-muted/20 px-4 text-center text-xs text-muted-foreground sm:text-sm">
                    Selecciona un curso para generar automáticamente los temas y calificaciones.
                  </div>
                )}

                {form.formState.errors.grades_snapshot?.message && (
                  <p className="text-xs font-medium text-destructive">
                    {form.formState.errors.grades_snapshot.message}
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Columna Lateral */}
        <div className="space-y-5 sm:space-y-6 lg:col-span-4">
          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="text-base font-semibold sm:text-lg">
                Observaciones Internas
              </CardTitle>
              <CardDescription className="text-xs sm:text-sm">
                Notas adicionales de coordinación o validación para gerencia.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Controller
                name="internal_observations"
                control={control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor={field.name} className="sr-only">
                      Observaciones Internas
                    </FieldLabel>
                    <Textarea
                      {...field}
                      value={field.value ?? ''}
                      id={field.name}
                      rows={5}
                      className="resize-none text-sm"
                      aria-invalid={fieldState.invalid}
                      placeholder="Detalles de pago, convenios, fechas de emisión sugeridas..."
                    />
                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                  </Field>
                )}
              />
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
            disabled={isPending || fields.length === 0}
            className="h-10 w-full gap-2 text-sm lg:w-auto lg:px-6"
          >
            {isPending ? (
              <>
                <IconLoader2 className="size-4 animate-spin" stroke={2} />
                {isEdit ? 'Guardando cambios...' : 'Enviando solicitud...'}
              </>
            ) : isEdit ? (
              <>
                <IconDeviceFloppy className="size-4" stroke={2} />
                Guardar Cambios
              </>
            ) : (
              <>
                <IconSend className="size-4" stroke={2} />
                Enviar Solicitud
              </>
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}
