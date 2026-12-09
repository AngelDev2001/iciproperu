'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

import { updateRole } from '@/app/actions/role-actions';
import { RoleFormValues } from '@/lib/validations/role';
import { RoleForm } from '@/app/(dashboard)/components/roles/role-form';

interface EditRoleClientProps {
  roleId: string;
  initialData: Partial<RoleFormValues>;
}

export function EditRoleClient({ roleId, initialData }: EditRoleClientProps) {
  const router = useRouter();
  const [isPending, startTransition] = React.useTransition();

  const handleUpdateRole = (values: RoleFormValues) => {
    startTransition(async () => {
      try {
        const result = await updateRole(roleId, values);

        if (result.success) {
          toast.success('Rol actualizado exitosamente');
          router.push('/roles');
          router.refresh();
        } else {
          toast.error(result.error || 'No se pudo actualizar el rol');
        }
      } catch {
        toast.error('Error de conexión con el servidor');
      }
    });
  };

  return (
    <RoleForm
      mode="edit"
      initialData={initialData}
      onSubmit={handleUpdateRole}
      isPending={isPending}
    />
  );
}
