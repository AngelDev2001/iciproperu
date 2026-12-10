'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  IconArrowLeft,
  IconDeviceFloppy,
  IconLoader2,
  IconSearch,
  IconUserPlus,
} from '@tabler/icons-react';
import { z } from 'zod';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Field, FieldError, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from '@/components/ui/input-group';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ROLE_LABELS } from '@/constants/roles';
import { STATUS_LABELS } from '@/constants/status';
import { PERU_LOCATIONS } from '@/lib/validations/locations';
import { UserFormValues } from '@/lib/validations/user';

const userClientSchema = z
  .object({
    role: z.string().min(1, 'Campo obligatorio'),
    status: z.enum(['active', 'inactive', 'suspended'], {
      message: 'Campo obligatorio',
    }),
    promoterCode: z.string().trim().optional().default(''),
    studentCode: z.string().trim().optional().default(''),
    modality: z.enum(['inperson', 'virtual']).optional().default('virtual'),
    documentType: z.enum(['dni'], { message: 'Campo obligatorio' }),
    documentNumber: z
      .string()
      .trim()
      .min(1, 'Campo obligatorio')
      .length(8, 'Debe tener 8 dígitos')
      .regex(/^[0-9]+$/, 'Solo se permiten números'),
    firstNames: z.string().trim().min(1, 'Campo obligatorio'),
    paternalSurname: z.string().trim().min(1, 'Campo obligatorio'),
    maternalSurname: z.string().trim().min(1, 'Campo obligatorio'),
    academicSpecialty: z.string().trim().optional().default(''),
    academicDegree: z.string().trim().optional().default(''),
    email: z.string().trim().toLowerCase().email('Formato de correo no válido'),
    countryCode: z.string().min(1, 'Campo obligatorio'),
    phoneNumber: z
      .string()
      .trim()
      .min(1, 'Campo obligatorio')
      .length(9, 'Debe tener 9 dígitos')
      .regex(/^9[0-9]{8}$/, 'Debe empezar con 9 y tener 9 dígitos'),
    department: z.string().min(1, 'Campo obligatorio'),
    province: z.string().min(1, 'Campo obligatorio'),
    district: z.string().min(1, 'Campo obligatorio'),
  })
  .superRefine((data, ctx) => {
    if (data.role === 'promoter') {
      if (!data.promoterCode) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Campo obligatorio',
          path: ['promoterCode'],
        });
      } else if (data.promoterCode.length !== 6) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Debe tener 6 caracteres',
          path: ['promoterCode'],
        });
      }
    }

    if (data.role === 'student') {
      if (!data.studentCode) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Campo obligatorio',
          path: ['studentCode'],
        });
      } else if (data.studentCode.length !== 6) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Debe tener 6 caracteres',
          path: ['studentCode'],
        });
      }
    }

    if (data.role === 'teacher') {
      if (!data.academicSpecialty) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Campo obligatorio',
          path: ['academicSpecialty'],
        });
      }
      if (!data.academicDegree) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Campo obligatorio',
          path: ['academicDegree'],
        });
      }
    }
  });

type UserClientFormValues = z.infer<typeof userClientSchema>;

export interface UserProfileRecord {
  id?: string;
  role?: string;
  status?: string;
  promoter_code?: string | null;
  student_code?: string | null;
  modality?: string | null;
  document_type?: string | null;
  document_number?: string;
  first_names?: string;
  paternal_surname?: string;
  maternal_surname?: string;
  academic_specialty?: string | null;
  academic_degree?: string | null;
  email?: string;
  country_code?: string | null;
  phone?: string | null;
  region?: string | null;
  province?: string | null;
  district?: string | null;
  created_at?: string;
}

interface UserFormProps {
  mode?: 'create' | 'edit';
  initialData?: UserProfileRecord | null;
  roles?: { slug: string; name: string }[];
  onSubmit: (values: UserFormValues) => void;
  isPending: boolean;
  onLookupDocument?: (documentNumber: string) => Promise<void>;
  isLookingUp?: boolean;
}

export function UserForm({
  mode = 'create',
  initialData,
  onSubmit,
  isPending,
  onLookupDocument,
  isLookingUp = false,
  roles,
}: UserFormProps) {
  const router = useRouter();
  const isEdit = mode === 'edit';

  const normalizedStatus = (
    initialData?.status === 'suspend' ? 'suspended' : initialData?.status || 'active'
  ) as UserClientFormValues['status'];

  const form = useForm<UserClientFormValues>({
    resolver: zodResolver(userClientSchema) as any,
    defaultValues: {
      role: (initialData?.role as UserClientFormValues['role']) || 'promoter',
      status: normalizedStatus,
      promoterCode: initialData?.promoter_code ?? '',
      studentCode: initialData?.student_code ?? '',
      modality: (initialData?.modality as UserClientFormValues['modality']) || 'virtual',
      documentType: (initialData?.document_type as UserClientFormValues['documentType']) || 'dni',
      documentNumber: initialData?.document_number ?? '',
      firstNames: initialData?.first_names ?? '',
      paternalSurname: initialData?.paternal_surname ?? '',
      maternalSurname: initialData?.maternal_surname ?? '',
      academicSpecialty: initialData?.academic_specialty ?? '',
      academicDegree: initialData?.academic_degree ?? '',
      email: initialData?.email ?? '',
      countryCode: initialData?.country_code ?? '+51',
      phoneNumber: initialData?.phone ?? '',
      department: initialData?.region ?? '',
      province: initialData?.province ?? '',
      district: initialData?.district ?? '',
    },
  });

  const { handleSubmit, control, watch, setValue, getValues } = form;

  const currentRole = watch('role');
  const selectedRegionName = watch('department');
  const selectedProvinceName = watch('province');

  const filteredProvinces = React.useMemo(
    () => PERU_LOCATIONS.find((r) => r.name === selectedRegionName)?.provinces || [],
    [selectedRegionName],
  );

  const filteredDistricts = React.useMemo(
    () => filteredProvinces.find((p) => p.name === selectedProvinceName)?.districts || [],
    [filteredProvinces, selectedProvinceName],
  );

  const handleFormSubmit = (values: UserClientFormValues) => {
    const payload = {
      role: values.role,
      status: values.status,
      promoter_code: values.role === 'promoter' ? values.promoterCode.toUpperCase() : null,
      student_code: values.role === 'student' ? values.studentCode.toUpperCase() : null,
      modality: values.role === 'student' ? values.modality : null,
      academic_specialty: values.role === 'teacher' ? values.academicSpecialty : null,
      academic_degree: values.role === 'teacher' ? values.academicDegree : null,
      document_type: values.documentType,
      document_number: values.documentNumber,
      first_names: values.firstNames,
      paternal_surname: values.paternalSurname,
      maternal_surname: values.maternalSurname,
      email: values.email,
      country_code: values.countryCode,
      phone: values.phoneNumber,
      region: values.department,
      province: values.province,
      district: values.district,
    } as unknown as UserFormValues;

    onSubmit(payload);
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
            {isEdit ? 'Editar Usuario' : 'Crear Nuevo Usuario'}
          </h1>
          <p className="text-xs text-muted-foreground sm:text-sm">
            {isEdit
              ? 'Actualiza el rol, estado de cuenta y datos personales del integrante.'
              : 'Configura el acceso, rol académico y la información personal del nuevo integrante.'}
          </p>
        </div>
      </div>

      <form
        id="user-form"
        onSubmit={handleSubmit(handleFormSubmit)}
        className="grid grid-cols-1 gap-5 sm:gap-6 lg:grid-cols-12 lg:items-start"
      >
        {/* Columna Principal */}
        <div className="space-y-5 sm:space-y-6 lg:col-span-8">
          {/* Información Personal */}
          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="text-base font-semibold sm:text-lg">
                Información Personal
              </CardTitle>
              <CardDescription className="text-xs sm:text-sm">
                Documento de identidad y nombres completos del usuario.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 sm:space-y-5">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <Controller
                  name="documentType"
                  control={control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel htmlFor={field.name} className="text-xs sm:text-sm" required>
                        Tipo de Documento
                      </FieldLabel>
                      <Select name={field.name} value={field.value} onValueChange={field.onChange}>
                        <SelectTrigger
                          id={field.name}
                          className="text-sm"
                          aria-invalid={fieldState.invalid}
                        >
                          <SelectValue placeholder="Selecciona un tipo" />
                        </SelectTrigger>
                        <SelectContent position="popper">
                          <SelectItem value="dni" className="text-sm">
                            DNI
                          </SelectItem>
                        </SelectContent>
                      </Select>
                      {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                    </Field>
                  )}
                />

                <div className="sm:col-span-2">
                  <Controller
                    name="documentNumber"
                    control={control}
                    render={({ field, fieldState }) => (
                      <Field data-invalid={fieldState.invalid}>
                        <FieldLabel htmlFor={field.name} className="text-xs sm:text-sm" required>
                          Número de Documento
                        </FieldLabel>
                        <InputGroup>
                          <InputGroupInput
                            {...field}
                            id={field.name}
                            maxLength={8}
                            inputMode="numeric"
                            className="tabular-nums text-sm"
                            aria-invalid={fieldState.invalid}
                            placeholder="Ej: 73528194"
                          />
                          {onLookupDocument && (
                            <InputGroupAddon align="inline-end">
                              <InputGroupButton
                                type="button"
                                variant="secondary"
                                disabled={isLookingUp || field.value?.length !== 8}
                                onClick={() => onLookupDocument(getValues('documentNumber'))}
                                className="cursor-pointer gap-1.5 text-xs"
                              >
                                {isLookingUp ? (
                                  <IconLoader2 className="size-3.5 animate-spin" />
                                ) : (
                                  <IconSearch className="size-3.5" stroke={2} />
                                )}
                                Buscar
                              </InputGroupButton>
                            </InputGroupAddon>
                          )}
                        </InputGroup>
                        {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                      </Field>
                    )}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <Controller
                  name="firstNames"
                  control={control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel htmlFor={field.name} className="text-xs sm:text-sm" required>
                        Nombres
                      </FieldLabel>
                      <Input
                        {...field}
                        id={field.name}
                        className="text-sm"
                        aria-invalid={fieldState.invalid}
                        placeholder="Ej: Juan Alberto"
                      />
                      {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                    </Field>
                  )}
                />

                <Controller
                  name="paternalSurname"
                  control={control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel htmlFor={field.name} className="text-xs sm:text-sm" required>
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
                  name="maternalSurname"
                  control={control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel htmlFor={field.name} className="text-xs sm:text-sm" required>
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

          {/* Contacto y Acceso */}
          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="text-base font-semibold sm:text-lg">
                Contacto y Credenciales
              </CardTitle>
              <CardDescription className="text-xs sm:text-sm">
                {isEdit
                  ? 'Correo electrónico asociado y número telefónico de contacto.'
                  : 'El correo y número de documento se usarán como credenciales iniciales de acceso.'}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Controller
                  name="email"
                  control={control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel htmlFor={field.name} className="text-xs sm:text-sm" required>
                        Correo Electrónico
                      </FieldLabel>
                      <Input
                        {...field}
                        id={field.name}
                        type="email"
                        disabled={isEdit}
                        className="text-sm"
                        aria-invalid={fieldState.invalid}
                        placeholder="juan.perez@iciproperu.com"
                      />
                      {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                    </Field>
                  )}
                />

                <div className="flex items-start gap-2">
                  <div className="w-20 shrink-0 sm:w-24">
                    <Controller
                      name="countryCode"
                      control={control}
                      render={({ field, fieldState }) => (
                        <Field data-invalid={fieldState.invalid}>
                          <FieldLabel htmlFor={field.name} className="text-xs sm:text-sm" required>
                            Prefijo
                          </FieldLabel>
                          <Select
                            name={field.name}
                            value={field.value}
                            onValueChange={field.onChange}
                          >
                            <SelectTrigger
                              id={field.name}
                              className="tabular-nums text-sm"
                              aria-invalid={fieldState.invalid}
                            >
                              <SelectValue placeholder="Código" />
                            </SelectTrigger>
                            <SelectContent position="popper">
                              <SelectItem value="+51">+51</SelectItem>
                            </SelectContent>
                          </Select>
                          {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                        </Field>
                      )}
                    />
                  </div>

                  <div className="min-w-0 flex-1">
                    <Controller
                      name="phoneNumber"
                      control={control}
                      render={({ field, fieldState }) => (
                        <Field data-invalid={fieldState.invalid}>
                          <FieldLabel htmlFor={field.name} className="text-xs sm:text-sm" required>
                            Número de Celular
                          </FieldLabel>
                          <Input
                            {...field}
                            id={field.name}
                            type="tel"
                            maxLength={9}
                            inputMode="numeric"
                            className="tabular-nums text-sm"
                            aria-invalid={fieldState.invalid}
                            placeholder="Ej: 987654321"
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

          {/* Ubicación Geográfica */}
          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="text-base font-semibold sm:text-lg">
                Ubicación Geográfica
              </CardTitle>
              <CardDescription className="text-xs sm:text-sm">
                Departamento, provincia y distrito de residencia.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <Controller
                  name="department"
                  control={control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel htmlFor={field.name} className="text-xs sm:text-sm" required>
                        Departamento
                      </FieldLabel>
                      <Select
                        name={field.name}
                        value={field.value}
                        onValueChange={(value) => {
                          field.onChange(value);
                          setValue('province', '');
                          setValue('district', '');
                        }}
                      >
                        <SelectTrigger
                          id={field.name}
                          className="text-sm"
                          aria-invalid={fieldState.invalid}
                        >
                          <SelectValue placeholder="Departamento" />
                        </SelectTrigger>
                        <SelectContent position="popper">
                          {PERU_LOCATIONS.map((department) => (
                            <SelectItem
                              key={department.id}
                              value={department.name}
                              className="text-sm"
                            >
                              {department.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                    </Field>
                  )}
                />

                <Controller
                  name="province"
                  control={control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel htmlFor={field.name} className="text-xs sm:text-sm" required>
                        Provincia
                      </FieldLabel>
                      <Select
                        name={field.name}
                        value={field.value}
                        disabled={!selectedRegionName}
                        onValueChange={(value) => {
                          field.onChange(value);
                          setValue('district', '');
                        }}
                      >
                        <SelectTrigger
                          id={field.name}
                          className="text-sm"
                          aria-invalid={fieldState.invalid}
                        >
                          <SelectValue placeholder="Provincia" />
                        </SelectTrigger>
                        <SelectContent position="popper">
                          {filteredProvinces.map((province) => (
                            <SelectItem
                              key={province.name}
                              value={province.name}
                              className="text-sm"
                            >
                              {province.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                    </Field>
                  )}
                />

                <Controller
                  name="district"
                  control={control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel htmlFor={field.name} className="text-xs sm:text-sm" required>
                        Distrito
                      </FieldLabel>
                      <Select
                        name={field.name}
                        value={field.value}
                        disabled={!selectedProvinceName}
                        onValueChange={field.onChange}
                      >
                        <SelectTrigger
                          id={field.name}
                          className="text-sm"
                          aria-invalid={fieldState.invalid}
                        >
                          <SelectValue placeholder="Distrito" />
                        </SelectTrigger>
                        <SelectContent position="popper">
                          {filteredDistricts.map((district) => (
                            <SelectItem key={district} value={district} className="text-sm">
                              {district}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                    </Field>
                  )}
                />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Columna Lateral: Rol, Estado y Atributos por Rol */}
        <div className="space-y-5 sm:space-y-6 lg:col-span-4">
          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="text-base font-semibold sm:text-lg">
                Rol y Estado de Cuenta
              </CardTitle>
              <CardDescription className="text-xs sm:text-sm">
                Define los permisos de acceso dentro de la plataforma.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Controller
                name="role"
                control={control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor={field.name} className="text-xs sm:text-sm" required>
                      Rol del Usuario
                    </FieldLabel>
                    <Select name={field.name} value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger
                        id={field.name}
                        className="text-sm"
                        aria-invalid={fieldState.invalid}
                      >
                        <SelectValue placeholder="Selecciona un rol" />
                      </SelectTrigger>
                      <SelectContent position="popper">
                        {roles && roles.length > 0
                          ? roles.map((r) => (
                              <SelectItem key={r.slug} value={r.slug} className="text-sm">
                                {r.name}
                              </SelectItem>
                            ))
                          : Object.entries(ROLE_LABELS).map(([key, value]) => (
                              <SelectItem key={key} value={key} className="text-sm">
                                {value}
                              </SelectItem>
                            ))}
                      </SelectContent>
                    </Select>
                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                  </Field>
                )}
              />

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
                        <SelectValue placeholder="Selecciona un estado" />
                      </SelectTrigger>
                      <SelectContent position="popper">
                        {Object.entries(STATUS_LABELS).map(([key, value]) => {
                          const normalizedKey = key === 'suspend' ? 'suspended' : key;
                          return (
                            <SelectItem
                              key={normalizedKey}
                              value={normalizedKey}
                              className="text-sm"
                            >
                              {value.label}
                            </SelectItem>
                          );
                        })}
                      </SelectContent>
                    </Select>
                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                  </Field>
                )}
              />

              {/* Campos dinámicos según Rol */}
              {currentRole === 'promoter' && (
                <div className="border-t border-border pt-4">
                  <Controller
                    name="promoterCode"
                    control={control}
                    render={({ field, fieldState }) => (
                      <Field data-invalid={fieldState.invalid}>
                        <FieldLabel htmlFor={field.name} className="text-xs sm:text-sm" required>
                          Código de Promotor
                        </FieldLabel>
                        <Input
                          {...field}
                          id={field.name}
                          maxLength={6}
                          className="uppercase tabular-nums text-sm"
                          aria-invalid={fieldState.invalid}
                          placeholder="Ej: PRM001"
                        />
                        {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                      </Field>
                    )}
                  />
                </div>
              )}

              {currentRole === 'student' && (
                <div className="space-y-4 border-t border-border pt-4">
                  <Controller
                    name="studentCode"
                    control={control}
                    render={({ field, fieldState }) => (
                      <Field data-invalid={fieldState.invalid}>
                        <FieldLabel htmlFor={field.name} className="text-xs sm:text-sm" required>
                          Código de Estudiante
                        </FieldLabel>
                        <Input
                          {...field}
                          id={field.name}
                          maxLength={6}
                          className="uppercase tabular-nums text-sm"
                          aria-invalid={fieldState.invalid}
                          placeholder="Ej: EST001"
                        />
                        {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                      </Field>
                    )}
                  />

                  <Controller
                    name="modality"
                    control={control}
                    render={({ field, fieldState }) => (
                      <Field data-invalid={fieldState.invalid}>
                        <FieldLabel htmlFor={field.name} className="text-xs sm:text-sm" required>
                          Modalidad de Estudio
                        </FieldLabel>
                        <Select
                          name={field.name}
                          value={field.value}
                          onValueChange={field.onChange}
                        >
                          <SelectTrigger
                            id={field.name}
                            className="text-sm"
                            aria-invalid={fieldState.invalid}
                          >
                            <SelectValue placeholder="Selecciona modalidad" />
                          </SelectTrigger>
                          <SelectContent position="popper">
                            <SelectItem value="virtual" className="text-sm">
                              Virtual
                            </SelectItem>
                            <SelectItem value="inperson" className="text-sm">
                              Presencial
                            </SelectItem>
                          </SelectContent>
                        </Select>
                        {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                      </Field>
                    )}
                  />
                </div>
              )}

              {currentRole === 'teacher' && (
                <div className="space-y-4 border-t border-border pt-4">
                  <Controller
                    name="academicSpecialty"
                    control={control}
                    render={({ field, fieldState }) => (
                      <Field data-invalid={fieldState.invalid}>
                        <FieldLabel htmlFor={field.name} className="text-xs sm:text-sm" required>
                          Especialidad Académica
                        </FieldLabel>
                        <Input
                          {...field}
                          id={field.name}
                          className="text-sm"
                          aria-invalid={fieldState.invalid}
                          placeholder="Ej: Derecho Constitucional"
                        />
                        {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                      </Field>
                    )}
                  />

                  <Controller
                    name="academicDegree"
                    control={control}
                    render={({ field, fieldState }) => (
                      <Field data-invalid={fieldState.invalid}>
                        <FieldLabel htmlFor={field.name} className="text-xs sm:text-sm" required>
                          Grado Académico
                        </FieldLabel>
                        <Input
                          {...field}
                          id={field.name}
                          className="text-sm"
                          aria-invalid={fieldState.invalid}
                          placeholder="Ej: Magíster / Bachiller"
                        />
                        {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                      </Field>
                    )}
                  />
                </div>
              )}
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
                {isEdit ? 'Actualizando...' : 'Registrando...'}
              </>
            ) : isEdit ? (
              <>
                <IconDeviceFloppy className="size-4" stroke={2} />
                Guardar Cambios
              </>
            ) : (
              <>
                <IconUserPlus className="size-4" stroke={2} />
                Registrar Usuario
              </>
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}
