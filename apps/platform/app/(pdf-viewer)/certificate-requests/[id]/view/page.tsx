'use client';

import * as React from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
  IconArrowLeft,
  IconArrowsHorizontal,
  IconCheck,
  IconDownload,
  IconFileCertificate,
  IconLoader2,
  IconMinus,
  IconPlus,
  IconPrinter,
  IconShare,
} from '@tabler/icons-react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import {
  CertificateData,
  MultiPageCertificate,
} from '@/app/(pdf-viewer)/certificate-requests/[id]/MultiPageCertificate';
import { getCertificateById } from '@/app/actions/certificate-actions';
import { cn } from '@/lib/utils';

const LANDSCAPE_WIDTH_PX = 1123;

export default function CertificateViewPage() {
  const router = useRouter();
  const params = useParams();
  const viewportRef = React.useRef<HTMLElement>(null);

  const [zoom, setZoom] = React.useState<number>(80);
  const [hasManualZoom, setHasManualZoom] = React.useState(false);
  const [activePage, setActivePage] = React.useState<1 | 2>(1);
  const [data, setData] = React.useState<CertificateData | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [copied, setCopied] = React.useState(false);

  const calculateFitZoom = React.useCallback(() => {
    if (typeof window === 'undefined') return 80;
    const containerWidth = viewportRef.current?.clientWidth || window.innerWidth;
    const horizontalPadding = containerWidth < 640 ? 24 : 72;
    const availableWidth = Math.max(containerWidth - horizontalPadding, 260);
    const fitPercent = Math.floor((availableWidth / LANDSCAPE_WIDTH_PX) * 100);
    return Math.max(25, Math.min(fitPercent, 100));
  }, []);

  // Ajusta el zoom automáticamente al montar y al cambiar tamaño de pantalla (si no se fijó manualmente)
  React.useEffect(() => {
    const updateZoom = () => {
      if (!hasManualZoom) {
        setZoom(calculateFitZoom());
      }
    };

    updateZoom();
    window.addEventListener('resize', updateZoom);
    return () => window.removeEventListener('resize', updateZoom);
  }, [calculateFitZoom, hasManualZoom, loading]);

  React.useEffect(() => {
    let active = true;

    async function fetchCertificate() {
      try {
        setLoading(true);
        const result = await getCertificateById(params.id as string);

        if (!result.success || !result.data) {
          throw new Error(result.error || 'No se encontró el certificado');
        }

        const cert = result.data;
        const rawDate = cert.approved_at || cert.created_at;

        if (!active) return;

        setData({
          studentName:
            `${cert.first_names} ${cert.paternal_surname} ${cert.maternal_surname || ''}`.trim(),
          documentType: cert.document_type,
          documentNumber: cert.document_number,
          courseName: cert.course_name,
          courseHours: cert.course_hours ?? 40,
          certificateCode: cert.certificate_code || 'PENDIENTE',
          status: cert.status,
          createdAt: cert.created_at,
          approvedAt: cert.approved_at,
          issueDate: rawDate
            ? new Date(rawDate).toLocaleDateString('es-PE', {
                day: '2-digit',
                month: 'long',
                year: 'numeric',
              })
            : 'Fecha no disponible',
          syllabus:
            cert?.grades_snapshot?.map((m: { topic: string; score: number }) => ({
              topic: m.topic,
              score: Number(m.score),
            })) || [],
        });
      } catch (error) {
        console.error('Error cargando certificado:', error);
        if (active) setData(null);
      } finally {
        if (active) setLoading(false);
      }
    }

    if (params.id) fetchCertificate();
    return () => {
      active = false;
    };
  }, [params.id]);

  // Detecta la página activa al hacer scroll
  React.useEffect(() => {
    if (!data) return;
    const frontEl = document.getElementById('cert-page-front');
    const backEl = document.getElementById('cert-page-back');
    if (!frontEl || !backEl) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActivePage(entry.target.id === 'cert-page-back' ? 2 : 1);
          }
        });
      },
      { threshold: 0.4 },
    );

    observer.observe(frontEl);
    observer.observe(backEl);
    return () => observer.disconnect();
  }, [data, zoom]);

  const handleZoomOut = () => {
    setHasManualZoom(true);
    setZoom((prev) => Math.max(prev - 10, 25));
  };

  const handleZoomIn = () => {
    setHasManualZoom(true);
    setZoom((prev) => Math.min(prev + 10, 160));
  };

  const handleFitToWidth = () => {
    setHasManualZoom(false);
    setZoom(calculateFitZoom());
  };

  // Atajos de teclado (+ / - / 0)
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === '+' || e.key === '=') {
        e.preventDefault();
        handleZoomIn();
      } else if (e.key === '-') {
        e.preventDefault();
        handleZoomOut();
      } else if (e.key === '0') {
        e.preventDefault();
        handleFitToWidth();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  });

  const handlePrint = () => {
    window.print();
  };

  const handleShare = async () => {
    if (!data) return;
    const verifyUrl =
      data.certificateCode && data.certificateCode !== 'PENDIENTE'
        ? `https://iciproperu.com/verificar/${data.certificateCode}`
        : window.location.href;

    if (navigator.share) {
      try {
        await navigator.share({
          title: `Certificado - ${data.studentName}`,
          text: `Certificado del curso ${data.courseName} (${data.certificateCode})`,
          url: verifyUrl,
        });
        return;
      } catch {
        // Fallback a portapapeles
      }
    }

    try {
      await navigator.clipboard.writeText(verifyUrl);
      setCopied(true);
      toast.success('Enlace de verificación copiado');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error('No se pudo copiar el enlace');
    }
  };

  const scrollToPage = (page: 1 | 2) => {
    const targetId = page === 1 ? 'cert-page-front' : 'cert-page-back';
    const el = document.getElementById(targetId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center gap-2.5 bg-[#202124]">
        <IconLoader2 className="size-7 animate-spin text-zinc-300" stroke={1.75} />
        <p className="text-xs text-zinc-400">Cargando documento...</p>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-[#202124] px-4 text-center">
        <IconFileCertificate className="size-8 text-zinc-400" stroke={1.5} />
        <div className="space-y-1">
          <h2 className="text-sm font-medium text-zinc-100 sm:text-base">
            Certificado no encontrado
          </h2>
          <p className="text-xs text-zinc-400">
            El documento solicitado no existe o fue eliminado.
          </p>
        </div>
        <Button
          variant="ghost"
          size="sm"
          className="text-zinc-200 hover:bg-zinc-800 hover:text-white"
          onClick={() => router.back()}
        >
          <IconArrowLeft className="mr-1.5 size-4" stroke={1.75} />
          Volver
        </Button>
      </div>
    );
  }

  return (
    <div className="print-root flex min-h-dvh w-full max-w-full flex-col overflow-x-clip bg-[#2b2d30]">
      {/* Barra superior estilo visor PDF de Chrome */}
      <header className="sticky top-0 z-40 w-full border-b border-black/30 bg-[#323639] text-zinc-100 shadow-sm print:hidden">
        {/* Fila principal */}
        <div className="mx-auto flex h-12 max-w-[1600px] items-center justify-between gap-2 px-2.5 sm:h-13 sm:px-4">
          {/* Izquierda: Volver + Nombre de archivo */}
          <div className="flex min-w-0 flex-1 items-center gap-1.5 sm:gap-2.5">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => router.back()}
              className="size-8 shrink-0 rounded-full text-zinc-200 hover:bg-white/10 hover:text-white"
              aria-label="Volver"
              title="Volver"
            >
              <IconArrowLeft className="size-4" stroke={2} />
            </Button>

            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-medium text-zinc-100 sm:text-sm">
                {data.certificateCode !== 'PENDIENTE' ? `${data.certificateCode} - ` : ''}
                {data.studentName}
              </p>
            </div>
          </div>

          {/* Centro (Desktop / Tablet): Indicador de página + Zoom */}
          <div className="hidden items-center gap-2 md:flex">
            {/* Indicador de página 1 / 2 */}
            <div className="flex items-center gap-1.5 text-xs text-zinc-300">
              <button
                type="button"
                onClick={() => scrollToPage(activePage === 1 ? 2 : 1)}
                className="flex h-7 min-w-7 items-center justify-center rounded bg-[#202124] px-2 font-medium tabular-nums text-zinc-100 transition-colors hover:bg-black/60"
                title="Cambiar entre Anverso y Constancia"
              >
                {activePage}
              </button>
              <span className="text-zinc-400">/</span>
              <span className="tabular-nums text-zinc-300">2</span>
            </div>

            <div className="h-4 w-px bg-white/15" />

            {/* Controles de Zoom */}
            <div className="flex items-center gap-1">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={handleZoomOut}
                disabled={zoom <= 25}
                className="size-8 rounded-full text-zinc-200 hover:bg-white/10 hover:text-white disabled:opacity-40"
                aria-label="Alejar"
                title="Alejar (-)"
              >
                <IconMinus className="size-4" stroke={2} />
              </Button>

              <button
                type="button"
                onClick={handleFitToWidth}
                className="flex h-7 w-13 items-center justify-center rounded bg-[#202124] px-2 text-xs font-medium tabular-nums text-zinc-100 transition-colors hover:bg-black/60"
                title="Ajustar al ancho (0)"
              >
                {zoom}%
              </button>

              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={handleZoomIn}
                disabled={zoom >= 160}
                className="size-8 rounded-full text-zinc-200 hover:bg-white/10 hover:text-white disabled:opacity-40"
                aria-label="Acercar"
                title="Acercar (+)"
              >
                <IconPlus className="size-4" stroke={2} />
              </Button>
            </div>

            <div className="h-4 w-px bg-white/15" />

            {/* Ajustar al ancho */}
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={handleFitToWidth}
              className="size-8 rounded-full text-zinc-200 hover:bg-white/10 hover:text-white"
              aria-label="Ajustar al ancho"
              title="Ajustar al ancho de pantalla (0)"
            >
              <IconArrowsHorizontal className="size-4" stroke={1.75} />
            </Button>
          </div>

          {/* Derecha: Compartir, Descargar, Imprimir */}
          <div className="flex shrink-0 items-center justify-end gap-1 sm:flex-1 sm:gap-1.5">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={handleShare}
              className="size-8 rounded-full text-zinc-200 hover:bg-white/10 hover:text-white"
              aria-label="Compartir enlace"
              title="Copiar enlace de verificación"
            >
              {copied ? (
                <IconCheck className="size-4 text-emerald-400" stroke={2} />
              ) : (
                <IconShare className="size-4" stroke={1.75} />
              )}
            </Button>

            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={handlePrint}
              className="size-8 rounded-full text-zinc-200 hover:bg-white/10 hover:text-white"
              aria-label="Descargar PDF"
              title="Descargar PDF"
            >
              <IconDownload className="size-4" stroke={1.75} />
            </Button>

            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={handlePrint}
              className="size-8 rounded-full text-zinc-200 hover:bg-white/10 hover:text-white"
              aria-label="Imprimir"
              title="Imprimir"
            >
              <IconPrinter className="size-4" stroke={1.75} />
            </Button>
          </div>
        </div>

        {/* Sub-barra compacta exclusiva para Móvil (< md) para evitar cualquier corte */}
        <div className="flex items-center justify-between border-t border-white/10 bg-[#292c2f] px-3 py-1.5 md:hidden">
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => scrollToPage(1)}
              className={cn(
                'rounded px-2 py-0.5 text-[11px] font-medium transition-colors',
                activePage === 1 ? 'bg-white/15 text-white' : 'text-zinc-400 hover:text-zinc-200',
              )}
            >
              Pág. 1
            </button>
            <button
              type="button"
              onClick={() => scrollToPage(2)}
              className={cn(
                'rounded px-2 py-0.5 text-[11px] font-medium transition-colors',
                activePage === 2 ? 'bg-white/15 text-white' : 'text-zinc-400 hover:text-zinc-200',
              )}
            >
              Pág. 2
            </button>
          </div>

          <div className="flex items-center gap-1">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={handleZoomOut}
              disabled={zoom <= 25}
              className="size-7 rounded-full text-zinc-200 hover:bg-white/10"
              aria-label="Alejar"
            >
              <IconMinus className="size-3.5" stroke={2} />
            </Button>

            <button
              type="button"
              onClick={handleFitToWidth}
              className="min-w-11 rounded bg-[#202124] px-1.5 py-0.5 text-center text-[11px] font-medium tabular-nums text-zinc-100"
            >
              {zoom}%
            </button>

            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={handleZoomIn}
              disabled={zoom >= 160}
              className="size-7 rounded-full text-zinc-200 hover:bg-white/10"
              aria-label="Acercar"
            >
              <IconPlus className="size-3.5" stroke={2} />
            </Button>

            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={handleFitToWidth}
              className="size-7 rounded-full text-zinc-200 hover:bg-white/10"
              aria-label="Ajustar al ancho"
            >
              <IconArrowsHorizontal className="size-3.5" stroke={1.75} />
            </Button>
          </div>
        </div>
      </header>

      {/* Lienzo del documento */}
      <main
        ref={viewportRef}
        className="print-main w-full flex-1 overflow-x-auto px-3 py-5 sm:px-8 sm:py-8"
      >
        <div className="print-canvas mx-auto flex w-fit flex-col items-center">
          <MultiPageCertificate data={data} zoom={zoom} />
        </div>
      </main>
    </div>
  );
}
