import { getUsers } from '@/app/actions/profiles-actions';
import { UsersCatalog } from '@/components/users/users-catalog';
import { getCurrentUser } from '@/lib/auth/get-current-user';
import { hasUserPermission } from '@/lib/permissions';
import { redirect } from 'next/navigation';

export default async function UsersPage() {
  const response = await getUsers();
  const users = response.success && response.data ? response.data : [];

  const user = await getCurrentUser();
  if (!hasUserPermission(user, 'users', 'view')) redirect('/');

  return (
    <div className="w-full p-4 sm:p-6">
      <UsersCatalog initialData={users} />
    </div>
  );
}
