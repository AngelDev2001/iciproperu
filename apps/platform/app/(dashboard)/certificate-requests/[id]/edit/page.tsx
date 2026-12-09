import { notFound, redirect } from 'next/navigation';
import { getCertificateById } from '@/app/actions/certificate-actions';
import { EditCertificateRequestClient } from './edit-certificate-request-client';

interface EditCertificateRequestPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditCertificateRequestPage({
  params,
}: EditCertificateRequestPageProps) {
  const { id } = await params;
  const response = await getCertificateById(id);

  if (!response.success || !response.data) {
    notFound();
  }

  // Solo las solicitudes pendientes pueden editarse
  if (response.data.status !== 'pending') {
    redirect('/certificate-requests');
  }

  return <EditCertificateRequestClient requestId={id} initialData={response.data} />;
}
