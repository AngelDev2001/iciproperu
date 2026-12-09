import { notFound } from 'next/navigation';
import { getUserById } from '@/app/actions/profiles-actions';
import { EditUserClient } from './edit-user-client';

interface EditUserPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditUserPage({ params }: EditUserPageProps) {
  const { id } = await params;
  const response = await getUserById(id);

  if (!response.success || !response.data) {
    notFound();
  }

  return <EditUserClient userId={id} initialData={response.data} />;
}
