'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import {
  IconAlertCircle,
  IconEye,
  IconEyeOff,
  IconLoader2,
  IconLock,
  IconLogin2,
  IconMail,
} from '@tabler/icons-react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Field, FieldError, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { createClient } from '@/lib/supabase/client';

const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, 'El correo electrónico es obligatorio')
    .email('Introduce un correo electrónico válido'),
  password: z.string().min(6, 'La contraseña debe tener al menos 6 caracteres'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const router = useRouter();
  const supabase = React.useMemo(() => createClient(), []);
  const [showPassword, setShowPassword] = React.useState(false);

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const {
    control,
    handleSubmit,
    setError,
    formState: { isSubmitting, errors },
  } = form;

  async function onSubmit(values: LoginFormValues) {
    const { error } = await supabase.auth.signInWithPassword({
      email: values.email,
      password: values.password,
    });

    if (error) {
      const message = 'Credenciales incorrectas o usuario no autorizado';
      setError('root', { message });
      toast.error(message);
      return;
    }

    toast.success('Sesión iniciada correctamente');
    router.push('/');
    router.refresh();
  }

  return (
    <div className="flex min-h-svh flex-col items-center justify-center bg-muted/40 p-4 sm:p-6 md:p-10">
      <div className="w-full max-w-md md:max-w-3xl lg:max-w-4xl">
        <Card className="overflow-hidden border-border p-0 shadow-sm">
          <CardContent className="grid p-0 md:grid-cols-2">
            {/* Columna Izquierda: Formulario */}
            <div className="flex flex-col justify-center p-6 sm:p-8 lg:p-10">
              <div className="mb-6 flex flex-col items-center text-center sm:mb-7">
                <img
                  src="/logo-iciproperu.png"
                  alt="Logo de Icipro Perú"
                  className="mb-3 h-11 w-auto object-contain"
                />
                <span className="text-xs font-semibold text-primary uppercase">Icipro Perú</span>
                <h1 className="mt-1 text-xl font-bold text-foreground sm:text-2xl">
                  Bienvenido de nuevo
                </h1>
                <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
                  Ingresa tus credenciales para acceder
                </p>
              </div>

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 sm:space-y-5" noValidate>
                {errors.root?.message && (
                  <div
                    role="alert"
                    className="flex items-start gap-2.5 rounded-lg border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-xs font-medium text-destructive sm:text-sm"
                  >
                    <IconAlertCircle className="mt-0.5 size-4 shrink-0" stroke={2} />
                    <span>{errors.root.message}</span>
                  </div>
                )}

                <Controller
                  name="email"
                  control={control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel htmlFor={field.name} className="text-xs sm:text-sm" required>
                        Correo Electrónico
                      </FieldLabel>
                      <div className="relative">
                        <IconMail
                          className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                          stroke={1.75}
                        />
                        <Input
                          {...field}
                          id={field.name}
                          type="email"
                          autoComplete="email"
                          disabled={isSubmitting}
                          aria-invalid={fieldState.invalid}
                          placeholder="nombre@iciproperu.com"
                          className="h-10 pl-9 text-sm"
                        />
                      </div>
                      {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                    </Field>
                  )}
                />

                <Controller
                  name="password"
                  control={control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <div className="flex items-center justify-between gap-2">
                        <FieldLabel htmlFor={field.name} className="text-xs sm:text-sm" required>
                          Contraseña
                        </FieldLabel>
                        <Link
                          href="/forgot-password"
                          className="text-xs font-medium text-primary hover:underline"
                        >
                          ¿Olvidaste tu contraseña?
                        </Link>
                      </div>
                      <div className="relative">
                        <IconLock
                          className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                          stroke={1.75}
                        />
                        <Input
                          {...field}
                          id={field.name}
                          type={showPassword ? 'text' : 'password'}
                          autoComplete="current-password"
                          disabled={isSubmitting}
                          aria-invalid={fieldState.invalid}
                          placeholder="••••••••"
                          className="h-10 pr-10 pl-9 text-sm"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((prev) => !prev)}
                          disabled={isSubmitting}
                          className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                          aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                        >
                          {showPassword ? (
                            <IconEyeOff className="size-4" stroke={1.75} />
                          ) : (
                            <IconEye className="size-4" stroke={1.75} />
                          )}
                        </button>
                      </div>
                      {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                    </Field>
                  )}
                />

                <Button
                  type="submit"
                  className="h-10 w-full gap-2 text-sm font-medium"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <>
                      <IconLoader2 className="size-4 animate-spin" stroke={2} />
                      Iniciando sesión...
                    </>
                  ) : (
                    <>
                      <IconLogin2 className="size-4" stroke={2} />
                      Iniciar Sesión
                    </>
                  )}
                </Button>
              </form>
            </div>

            {/* Columna Derecha: Panel Institucional (Desktop / Tablet) */}
            <div className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-[#071912] via-[#0d281e] to-[#134e3a] p-8 text-white md:flex lg:p-10">
              <div className="pointer-events-none absolute -top-20 -right-20 size-64 rounded-full bg-emerald-400/10 blur-3xl" />
              <div className="pointer-events-none absolute -bottom-24 -left-24 size-72 rounded-full bg-teal-300/10 blur-3xl" />

              <div className="relative z-10 flex justify-end">
                <span className="text-xs font-semibold text-white/75 uppercase">Icipro Perú</span>
              </div>

              <blockquote className="relative z-10 my-auto space-y-4">
                <p className="text-lg leading-relaxed font-light italic text-white/95 lg:text-xl">
                  &ldquo;La educación es el arma más poderosa para cambiar el mundo.&rdquo;
                </p>
                <footer className="flex items-center gap-2 text-xs font-medium text-emerald-300/90 uppercase">
                  <span className="h-px w-6 bg-emerald-400/50" />
                  <span>Gestión Académica y Certificación</span>
                </footer>
              </blockquote>

              <div className="relative z-10" />
            </div>
          </CardContent>
        </Card>

        <p className="mt-5 text-balance text-center text-xs text-muted-foreground [&_a]:underline [&_a]:underline-offset-4 hover:[&_a]:text-primary">
          Al iniciar sesión, aceptas nuestros <Link href="#">Términos de Servicio</Link> y{' '}
          <Link href="#">Política de Privacidad</Link>.
        </p>
      </div>
    </div>
  );
}
