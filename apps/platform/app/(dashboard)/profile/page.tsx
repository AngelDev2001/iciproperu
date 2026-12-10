'use client';

import * as React from 'react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import {
  IconCamera,
  IconCheck,
  IconDeviceFloppy,
  IconLoader2,
  IconMail,
  IconPhone,
  IconPhoto,
  IconShieldCheck,
  IconTrash,
  IconUser,
} from '@tabler/icons-react';
import { toast } from 'sonner';

import { useUser } from '@/components/providers/user-provider';
import { FileUpload } from '@/components/shared';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Field, FieldError, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';

const profileSchema = z.object({
  first_names: z.string().trim().min(2, 'Ingresa tus nombres'),
  last_names: z.string().trim().min(2, 'Ingresa tus apellidos'),
  phone: z
    .string()
    .trim()
    .max(20, 'El teléfono no puede superar los 20 caracteres')
    .optional()
    .or(z.literal('')),
});

type ProfileFormValues = z.infer<typeof profileSchema>;
type UploadTarget = 'avatar' | 'cover' | null;

export default function ProfilePage() {
  const { user } = useUser();

  // Estados para archivos nuevos seleccionados desde el modal
  const [avatarFile, setAvatarFile] = React.useState<File | null>(null);
  const [coverFile, setCoverFile] = React.useState<File | null>(null);

  // URLs actuales (desde sesión/BD)
  const initialAvatarUrl = user?.avatarUrl ?? null;
  const initialCoverUrl: string | null = null; // Conectar luego con profile.cover_url

  // Previsualizaciones locales
  const [avatarPreview, setAvatarPreview] = React.useState<string | null>(initialAvatarUrl);
  const [coverPreview, setCoverPreview] = React.useState<string | null>(initialCoverUrl);

  // Estado del modal de subida
  const [uploadTarget, setUploadTarget] = React.useState<UploadTarget>(null);
  const [modalFiles, setModalFiles] = React.useState<File[]>([]);
  const [modalError, setModalError] = React.useState<string | undefined>(undefined);

  const defaultValues = React.useMemo<ProfileFormValues>(() => {
    const parts = (user?.fullName ?? 'Angel Gala').trim().split(/\s+/);
    return {
      first_names: parts[0] ?? '',
      last_names: parts.slice(1).join(' ') ?? '',
      phone: '',
    };
  }, [user?.fullName]);

  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues,
  });

  const {
    control,
    handleSubmit,
    reset,
    watch,
    formState: { isSubmitting, isDirty },
  } = form;

  React.useEffect(() => {
    reset(defaultValues);
  }, [defaultValues, reset]);

  React.useEffect(() => {
    setAvatarPreview(initialAvatarUrl);
  }, [initialAvatarUrl]);

  // Limpieza de ObjectURLs al desmontar
  React.useEffect(() => {
    return () => {
      if (avatarPreview?.startsWith('blob:')) URL.revokeObjectURL(avatarPreview);
      if (coverPreview?.startsWith('blob:')) URL.revokeObjectURL(coverPreview);
    };
  }, [avatarPreview, coverPreview]);

  const watchedFirstNames = watch('first_names');
  const watchedLastNames = watch('last_names');

  const displayName =
    [watchedFirstNames, watchedLastNames].filter(Boolean).join(' ').trim() ||
    user?.fullName ||
    'Usuario';

  const initials = displayName
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase() ?? '')
    .join('');

  const hasMediaChanges = Boolean(avatarFile || coverFile);
  const hasAnyChanges = isDirty || hasMediaChanges;

  function openUploadModal(target: Exclude<UploadTarget, null>) {
    setModalFiles([]);
    setModalError(undefined);
    setUploadTarget(target);
  }

  function closeUploadModal() {
    setUploadTarget(null);
    setModalFiles([]);
    setModalError(undefined);
  }

  function handleConfirmUpload() {
    const file = modalFiles[0];
    if (!file) {
      setModalError('Selecciona una imagen antes de continuar.');
      return;
    }

    const objectUrl = URL.createObjectURL(file);

    if (uploadTarget === 'avatar') {
      if (avatarPreview?.startsWith('blob:')) URL.revokeObjectURL(avatarPreview);
      setAvatarFile(file);
      setAvatarPreview(objectUrl);
      toast.success('Foto de perfil lista para guardar');
    } else if (uploadTarget === 'cover') {
      if (coverPreview?.startsWith('blob:')) URL.revokeObjectURL(coverPreview);
      setCoverFile(file);
      setCoverPreview(objectUrl);
      toast.success('Foto de portada lista para guardar');
    }

    closeUploadModal();
  }

  function handleDiscard() {
    reset(defaultValues);
    if (avatarPreview?.startsWith('blob:')) URL.revokeObjectURL(avatarPreview);
    if (coverPreview?.startsWith('blob:')) URL.revokeObjectURL(coverPreview);
    setAvatarFile(null);
    setCoverFile(null);
    setAvatarPreview(initialAvatarUrl);
    setCoverPreview(initialCoverUrl);
  }

  async function onSubmit(values: ProfileFormValues) {
    // Aquí conectarás la subida a Supabase Storage (avatarFile / coverFile)
    // y el update en la tabla `profiles` con `values`
    console.log('Guardando perfil:', { values, avatarFile, coverFile });

    await new Promise((resolve) => setTimeout(resolve, 600));
    setAvatarFile(null);
    setCoverFile(null);
    reset(values);
    toast.success('Perfil actualizado correctamente');
  }

  return (
    <div className="w-full space-y-5 p-4 sm:space-y-6 sm:p-6">
      {/* Cabecera */}
      <div className="space-y-1">
        <h1 className="text-lg font-semibold tracking-tight sm:text-xl md:text-2xl">Mi Perfil</h1>
        <p className="text-xs text-muted-foreground sm:text-sm">
          Gestiona tu información personal y la apariencia de tu cuenta.
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5 sm:space-y-6" noValidate>
        {/* Tarjeta de Portada y Foto de Perfil */}
        <Card className="overflow-hidden border-border p-0 shadow-xs">
          {/* Banner de Portada */}
          <div className="relative h-36 w-full bg-linear-to-br from-[#071912] via-[#0d281e] to-[#134e3a] sm:h-44 md:h-48">
            {coverPreview && (
              <img src={coverPreview} alt="Foto de portada" className="size-full object-cover" />
            )}

            <div className="absolute inset-0 bg-black/15" />

            <div className="absolute top-3 right-3 flex items-center gap-2 sm:top-4 sm:right-4">
              {coverPreview && (
                <Button
                  type="button"
                  size="icon"
                  variant="secondary"
                  className="size-8 border border-border/60 bg-background/90 text-foreground shadow-xs backdrop-blur-xs hover:bg-destructive hover:text-destructive-foreground"
                  onClick={() => {
                    if (coverPreview.startsWith('blob:')) URL.revokeObjectURL(coverPreview);
                    setCoverFile(null);
                    setCoverPreview(null);
                  }}
                  aria-label="Quitar portada"
                  title="Quitar portada"
                >
                  <IconTrash className="size-4" stroke={1.75} />
                </Button>
              )}

              <Button
                type="button"
                size="sm"
                variant="secondary"
                className="h-8 gap-1.5 border border-border/60 bg-background/90 px-3 text-xs font-medium shadow-xs backdrop-blur-xs hover:bg-background"
                onClick={() => openUploadModal('cover')}
              >
                <IconPhoto className="size-3.5" stroke={1.75} />
                <span>{coverPreview ? 'Cambiar portada' : 'Subir portada'}</span>
              </Button>
            </div>
          </div>

          {/* Avatar + Resumen de Usuario */}
          <CardContent className="px-5 pt-0 pb-5 sm:px-6 sm:pb-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:gap-4">
              <div className="relative -mt-12 w-fit sm:-mt-14">
                <Avatar className="size-24 border-4 border-background bg-muted shadow-sm sm:size-28">
                  <AvatarImage src={avatarPreview ?? undefined} alt={displayName} />
                  <AvatarFallback className="text-xl font-semibold sm:text-2xl">
                    {initials || 'US'}
                  </AvatarFallback>
                </Avatar>

                <Button
                  type="button"
                  size="icon"
                  variant="secondary"
                  onClick={() => openUploadModal('avatar')}
                  className="absolute right-0 bottom-0 size-8 rounded-full border border-border bg-background shadow-xs hover:bg-accent"
                  aria-label="Cambiar foto de perfil"
                  title="Cambiar foto de perfil"
                >
                  <IconCamera className="size-4" stroke={1.75} />
                </Button>
              </div>

              <div className="space-y-0.5 pb-1">
                <h2 className="text-base font-semibold text-foreground sm:text-lg">
                  {displayName}
                </h2>
                <p className="text-xs text-muted-foreground sm:text-sm">
                  {user?.email ?? 'galafloresangelemilio@gmail.com'}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Tarjeta de Información Personal */}
        <Card>
          <CardHeader className="pb-4">
            <CardTitle className="text-base font-semibold sm:text-lg">
              Información Personal
            </CardTitle>
            <CardDescription className="text-xs sm:text-sm">
              Actualiza tus datos de contacto y visualización dentro de la plataforma.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5">
            <Controller
              name="first_names"
              control={control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name} className="text-xs sm:text-sm" required>
                    Nombres
                  </FieldLabel>
                  <div className="relative">
                    <IconUser
                      className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                      stroke={1.75}
                    />
                    <Input
                      {...field}
                      id={field.name}
                      disabled={isSubmitting}
                      aria-invalid={fieldState.invalid}
                      placeholder="Ej: Angel Emilio"
                      className="h-10 pl-9 text-sm"
                    />
                  </div>
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />

            <Controller
              name="last_names"
              control={control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name} className="text-xs sm:text-sm" required>
                    Apellidos
                  </FieldLabel>
                  <div className="relative">
                    <IconUser
                      className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                      stroke={1.75}
                    />
                    <Input
                      {...field}
                      id={field.name}
                      disabled={isSubmitting}
                      aria-invalid={fieldState.invalid}
                      placeholder="Ej: Gala Flores"
                      className="h-10 pl-9 text-sm"
                    />
                  </div>
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />

            <Field>
              <FieldLabel htmlFor="profile-email" className="text-xs sm:text-sm">
                Correo Electrónico
              </FieldLabel>
              <div className="relative">
                <IconMail
                  className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                  stroke={1.75}
                />
                <Input
                  id="profile-email"
                  value={user?.email ?? 'galafloresangelemilio@gmail.com'}
                  disabled
                  className="h-10 bg-muted/60 pl-9 text-sm"
                />
              </div>
            </Field>

            <Controller
              name="phone"
              control={control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name} className="text-xs sm:text-sm">
                    Teléfono / Celular
                  </FieldLabel>
                  <div className="relative">
                    <IconPhone
                      className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                      stroke={1.75}
                    />
                    <Input
                      {...field}
                      value={field.value ?? ''}
                      id={field.name}
                      type="tel"
                      disabled={isSubmitting}
                      aria-invalid={fieldState.invalid}
                      placeholder="+51 999 999 999"
                      className="h-10 pl-9 text-sm"
                    />
                  </div>
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />

            <Field className="sm:col-span-2">
              <FieldLabel htmlFor="profile-role" className="text-xs sm:text-sm">
                Rol Asignado
              </FieldLabel>
              <div className="relative">
                <IconShieldCheck
                  className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                  stroke={1.75}
                />
                <Input
                  id="profile-role"
                  value={user?.role ?? 'Super Admin'}
                  disabled
                  className="h-10 bg-muted/60 pl-9 text-sm"
                />
              </div>
            </Field>
          </CardContent>
        </Card>

        {/* Botones de Acción */}
        <div className="flex flex-col-reverse gap-3 border-t border-border pt-5 sm:flex-row sm:justify-end">
          <Button
            type="button"
            variant="outline"
            className="h-10 w-full gap-1.5 text-sm sm:w-auto sm:px-5"
            disabled={!hasAnyChanges || isSubmitting}
            onClick={handleDiscard}
          >
            Cancelar
          </Button>
          <Button
            type="submit"
            className="h-10 w-full gap-1.5 text-sm sm:w-auto sm:px-6"
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <>
                <IconLoader2 className="size-4 animate-spin" stroke={2} />
                Guardando...
              </>
            ) : (
              <>
                <IconDeviceFloppy className="size-4" stroke={2} />
                Guardar Cambios
              </>
            )}
          </Button>
        </div>
      </form>

      {/* Modal con FileUpload para Portada y Foto de Perfil */}
      <Dialog
        open={uploadTarget !== null}
        onOpenChange={(open) => {
          if (!open) closeUploadModal();
        }}
      >
        <DialogContent className="gap-5 p-6 sm:max-w-md">
          <DialogHeader className="space-y-1.5 text-left">
            <DialogTitle className="text-base font-semibold sm:text-lg">
              {uploadTarget === 'avatar'
                ? 'Actualizar foto de perfil'
                : 'Actualizar foto de portada'}
            </DialogTitle>
            <DialogDescription className="text-xs sm:text-sm">
              {uploadTarget === 'avatar'
                ? 'Sube una imagen cuadrada (1:1) en formato JPG, PNG o WebP.'
                : 'Sube una imagen panorámica (16:9) en formato JPG, PNG o WebP.'}
            </DialogDescription>
          </DialogHeader>

          <div>
            <FileUpload
              accept="image/*"
              multiple={false}
              value={modalFiles}
              onChange={(files) => {
                setModalError(undefined);
                setModalFiles(files ?? []);
              }}
              error={modalError}
            />
          </div>

          <DialogFooter className="flex flex-col-reverse gap-2.5 border-t border-border pt-4 sm:flex-row sm:justify-end sm:gap-3">
            <Button
              type="button"
              variant="outline"
              className="h-10 w-full sm:w-auto sm:px-4"
              onClick={closeUploadModal}
            >
              Cancelar
            </Button>
            <Button
              type="button"
              className="h-10 w-full gap-1.5 sm:w-auto sm:px-5"
              onClick={handleConfirmUpload}
            >
              <IconCheck className="size-4" stroke={2} />
              Aplicar imagen
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
