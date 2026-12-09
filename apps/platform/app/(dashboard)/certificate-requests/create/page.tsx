'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

import { saveCertificate } from '@/app/actions/certificate-actions';
import { type Certificate } from '@/lib/validations/certificate';
import { CertificateRequestForm } from '@/app/(dashboard)/components/certificate-requests/certificate-requests-form';

export default function NewCertificateRequestPage() {
  const router = useRouter();
  const [isPending, startTransition] = React.useTransition();

  const handleCreateRequest = (values: Certificate) => {
    startTransition(async () => {
      try {
        const result = await saveCertificate(values);

        if (result.success) {
          toast.success('Solicitud enviada correctamente');
          router.push('/certificate-requests');
          router.refresh();
        } else {
          toast.error(result.error || 'Error al guardar la solicitud');
        }
      } catch {
        toast.error('Error crítico de conexión');
      }
    });
  };

  return (
    <CertificateRequestForm mode="create" onSubmit={handleCreateRequest} isPending={isPending} />
  );
}
