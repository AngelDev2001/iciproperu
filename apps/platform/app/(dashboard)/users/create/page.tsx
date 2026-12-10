import { redirect } from 'next/navigation';
import { getActiveRoles } from '@/app/actions/role-actions';
import { getCurrentUser } from '@/lib/auth/get-current-user';
import { hasUserPermission } from '@/lib/permissions';
import { CreateUserClient } from './create-user-client';

export default async function CreateUserPage() {
  const user = await getCurrentUser();
  if (!hasUserPermission(user, 'users', 'create')) {
    redirect('/users');
  }

  const roles = await getActiveRoles();

  return <CreateUserClient roles={roles} />;
}
