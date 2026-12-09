import { getCertificates } from '@/app/actions/certificate-actions';
import { CertificateRequestsCatalog } from '@/app/(dashboard)/components/certificate-requests/certificate-requests-catalog';

export default async function CertificateRequestsPage() {
  const response = await getCertificates();
  const certificates = response.success && response.data ? response.data : [];

  return (
    <div className="w-full p-4 sm:p-6">
      <CertificateRequestsCatalog initialData={certificates} />
    </div>
  );
}
