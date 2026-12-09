import { getUsers } from '@/app/actions/profiles-actions';
import { UsersCatalog } from '@/app/(dashboard)/components/users/users-catalog';

export default async function UsersPage() {
  const response = await getUsers();
  const users = response.success && response.data ? response.data : [];

  return (
    <div className="w-full p-4 sm:p-6">
      <UsersCatalog initialData={users} />
    </div>
  );
}
