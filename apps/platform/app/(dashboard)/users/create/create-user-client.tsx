'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

import { saveUser } from '@/app/actions/profiles-actions';
import { type RoleOption } from '@/app/actions/role-actions';
import { UserForm } from '@/components/users/user-form';
import { type UserFormValues } from '@/lib/validations/user';

export function CreateUserClient({ roles }: { roles: RoleOption[] }) {
  const router = useRouter();
  const [isPending, startTransition] = React.useTransition();

  const handleCreateUser = (values: UserFormValues) => {
    startTransition(async () => {
      try {
        const result = await saveUser(values);

        if (result.success) {
          toast.success('Usuario registrado exitosamente');
          router.push('/users');
          router.refresh();
        } else {
          toast.error(result.error || 'Ocurrió un error al registrar el usuario');
        }
      } catch {
        toast.error('Error inesperado de conexión');
      }
    });
  };

  return <UserForm mode="create" roles={roles} onSubmit={handleCreateUser} isPending={isPending} />;
}
