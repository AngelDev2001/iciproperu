'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

import { saveRole } from '@/app/actions/role-actions';
import { RoleFormValues } from '@/lib/validations/role';
import { RoleForm } from '@/app/(dashboard)/components/roles/role-form';

export default function CreateRolePage() {
  const router = useRouter();
  const [isPending, startTransition] = React.useTransition();

  const handleCreateRole = (values: RoleFormValues) => {
    startTransition(async () => {
      try {
        const result = await saveRole(values);

        if (result.success) {
          toast.success('Rol creado exitosamente');
          router.push('/roles');
          router.refresh();
        } else {
          toast.error(result.error || 'Ocurrió un error al crear el rol');
        }
      } catch {
        toast.error('Error de conexión con el servidor');
      }
    });
  };

  return <RoleForm mode="create" onSubmit={handleCreateRole} isPending={isPending} />;
}
