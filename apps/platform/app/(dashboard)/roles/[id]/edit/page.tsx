import { notFound, redirect } from 'next/navigation';
import { getRoleById } from '@/app/actions/role-actions';
import { EditRoleClient } from '@/app/(dashboard)/roles/[id]/edit/edit-role-client';
import { getCurrentUser } from '@/lib/auth/get-current-user';
import { hasUserPermission } from '@/lib/permissions';

interface EditRolePageProps {
  params: Promise<{ id: string }>;
}

export default async function EditRolePage({ params }: EditRolePageProps) {
  const user = await getCurrentUser();
  if (!hasUserPermission(user, 'roles', 'edit')) {
    redirect('/roles');
  }

  const { id } = await params;
  const response = await getRoleById(id);

  if (!response.success || !response.data) {
    notFound();
  }

  if (response.data.slug === 'superadmin') {
    redirect('/roles');
  }

  return <EditRoleClient roleId={id} initialData={response.data} />;
}
