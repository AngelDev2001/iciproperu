'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

import { updateCertificate } from '@/app/actions/certificate-actions';
import { type Certificate } from '@/lib/validations/certificate';
import { CertificateRequestForm } from '@/app/(dashboard)/components/certificate-requests/certificate-requests-form';

interface EditCertificateRequestClientProps {
  requestId: string;
  initialData: Partial<Certificate>;
}

export function EditCertificateRequestClient({
  requestId,
  initialData,
}: EditCertificateRequestClientProps) {
  const router = useRouter();
  const [isPending, startTransition] = React.useTransition();

  const handleUpdateRequest = (values: Certificate) => {
    startTransition(async () => {
      try {
        const result = await updateCertificate(requestId, values);

        if (result.success) {
          toast.success('Solicitud actualizada exitosamente');
          router.push('/certificate-requests');
          router.refresh();
        } else {
          toast.error(result.error || 'Ocurrió un error al actualizar la solicitud');
        }
      } catch {
        toast.error('Error de conexión con el servidor');
      }
    });
  };

  return (
    <CertificateRequestForm
      mode="edit"
      initialData={initialData}
      onSubmit={handleUpdateRequest}
      isPending={isPending}
    />
  );
}
