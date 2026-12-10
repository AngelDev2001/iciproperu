'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

import { updateUser } from '@/app/actions/profiles-actions';
import { UserFormValues } from '@/lib/validations/user';
import { UserForm, UserProfileRecord } from '@/components/users/user-form';

interface EditUserClientProps {
  userId: string;
  initialData: UserProfileRecord;
  roles?: { slug: string; name: string }[];
}

export function EditUserClient({ userId, initialData, roles }: EditUserClientProps) {
  const router = useRouter();
  const [isPending, startTransition] = React.useTransition();

  const handleUpdateUser = (values: UserFormValues) => {
    startTransition(async () => {
      try {
        const result = await updateUser(userId, values);

        if (result.success) {
          toast.success('Usuario actualizado exitosamente');
          router.push('/users');
          router.refresh();
        } else {
          toast.error(result.error || 'No se pudo actualizar el usuario');
        }
      } catch {
        toast.error('Error de conexión con el servidor');
      }
    });
  };

  return (
    <UserForm
      mode="edit"
      initialData={initialData}
      onSubmit={handleUpdateUser}
      isPending={isPending}
      roles={roles}
    />
  );
}
