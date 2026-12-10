import { notFound, redirect } from 'next/navigation';
import { getUserById } from '@/app/actions/profiles-actions';
import { getActiveRoles } from '@/app/actions/role-actions';
import { getCurrentUser } from '@/lib/auth/get-current-user';
import { hasUserPermission } from '@/lib/permissions';
import { EditUserClient } from './edit-user-client';

interface EditUserPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditUserPage({ params }: EditUserPageProps) {
  const currentUser = await getCurrentUser();
  if (!hasUserPermission(currentUser, 'users', 'edit')) {
    redirect('/users');
  }

  const { id } = await params;
  const [response, roles] = await Promise.all([getUserById(id), getActiveRoles()]);

  if (!response.success || !response.data) {
    notFound();
  }

  return <EditUserClient userId={id} initialData={response.data} roles={roles} />;
}
