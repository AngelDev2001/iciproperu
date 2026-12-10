import React, { Suspense } from 'react';
import { _Hero } from '@/sections/_Hero';
import { CertificateVerifier } from '@/sections/CertificateVerifier';

export default function CertificatesPage() {
  return (
    <div>
      <_Hero
        image="/about-hero.png"
        imageAlt="Verificador de Certificados ICIPRO PERÚ"
        currentPage="Verificar Certificado"
        title="Verificador Oficial de Certificados"
        description="Comprueba de manera rápida y segura la autenticidad de los diplomas y certificados emitidos por el Instituto de Capacitación Integral Profesional."
      />
      <Suspense
        fallback={
          <div className="py-20 text-center text-sm text-muted-foreground">
            Cargando verificador...
          </div>
        }
      >
        <CertificateVerifier />
      </Suspense>
    </div>
  );
}
