import { notFound } from 'next/navigation';
import { getRoleById } from '@/app/actions/role-actions';

interface EditRolePageProps {
  params: Promise<{ id: string }>;
}

export default async function EditRolePage({ params }: EditRolePageProps) {
  const { id } = await params;
  const response = await getRoleById(id);

  if (!response.success || !response.data) {
    notFound();
  }

  return <EditRoleClient roleId={id} initialData={response.data} />;
}
