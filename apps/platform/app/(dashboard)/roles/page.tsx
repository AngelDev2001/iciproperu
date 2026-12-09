import { getRoles } from '@/app/actions/role-actions';
import { RolesCatalog } from '@/components/roles/roles-catalog';

export default async function RolesPage() {
  const response = await getRoles();
  const roles = response.success && response.data ? response.data : [];

  return (
    <div className="w-full p-4 sm:p-6">
      <RolesCatalog initialData={roles} />
    </div>
  );
}
