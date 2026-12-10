'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useParams } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  IconArrowLeft,
  IconArrowRight,
  IconBook2,
  IconBrandWhatsapp,
  IconCertificate,
  IconChevronRight,
  IconCircleCheckFilled,
  IconDeviceLaptop,
  IconFileText,
  IconHash,
  IconShieldCheck,
} from '@tabler/icons-react';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { ContentWidth } from '@/components/ContentWidth';

interface ApiCourseModule {
  title: string;
  order?: number;
  topics?: string[];
  description?: string;
}

interface ApiCourse {
  id: string;
  title: string;
  description: string | null;
  course_code: string;
  image_url: string | null;
  modality: 'online' | 'in_person' | 'hybrid';
  modules?: ApiCourseModule[];
}

const PLATFORM_URL = process.env.NEXT_PUBLIC_PLATFORM_URL || 'https://platform.iciproperu.com';
const WHATSAPP_NUMBER = '51947979136';

const MODALITY_LABELS: Record<ApiCourse['modality'], string> = {
  online: 'Modalidad Virtual',
  in_person: 'Modalidad Presencial',
  hybrid: 'Modalidad Híbrida',
};

const createCoursePlaceholder = (title: string) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500" fill="none">
      <rect width="800" height="500" fill="#0b3826"/>
      <circle cx="660" cy="110" r="180" fill="#34d399" fill-opacity="0.16"/>
      <circle cx="150" cy="420" r="160" fill="#34d399" fill-opacity="0.12"/>
      <rect x="260" y="135" width="280" height="190" rx="18" fill="#ffffff" fill-opacity="0.1" stroke="#ffffff" stroke-opacity="0.22" stroke-width="2"/>
      <rect x="292" y="170" width="130" height="14" rx="7" fill="#34d399" fill-opacity="0.85"/>
      <rect x="292" y="200" width="216" height="10" rx="5" fill="#ffffff" fill-opacity="0.45"/>
      <rect x="292" y="222" width="180" height="10" rx="5" fill="#ffffff" fill-opacity="0.3"/>
      <rect x="292" y="264" width="96" height="28" rx="14" fill="#34d399"/>
      <text x="400" y="382" text-anchor="middle" fill="#ffffff" fill-opacity="0.75" font-family="system-ui, sans-serif" font-size="16" font-weight="600">${title.slice(0, 32)}</text>
    </svg>`,
  )}`;

const benefits = [
  'Certificación institucional con código único y validación QR en tiempo real.',
  'Acceso las 24 horas al aula virtual y materiales de estudio descargables.',
  'Plana docente especializada con experiencia práctica en el sector público y privado.',
  'Acompañamiento académico continuo durante todo el desarrollo del programa.',
];

export default function CourseDetailsPage() {
  const params = useParams<{ slug: string }>();
  const slug = decodeURIComponent(params?.slug || '').toLowerCase();

  const [course, setCourse] = useState<ApiCourse | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    async function loadCourseDetail() {
      try {
        const res = await fetch(`${PLATFORM_URL}/api/public/courses/${encodeURIComponent(slug)}`, {
          cache: 'no-store',
        });
        const json = await res.json();

        if (isMounted && res.ok && json.success && json.data) {
          setCourse(json.data);
        } else if (isMounted) {
          setCourse(null);
        }
      } catch (error) {
        console.error('Error al cargar el detalle del curso:', error);
        if (isMounted) setCourse(null);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    if (slug) {
      loadCourseDetail();
    } else {
      setIsLoading(false);
    }

    return () => {
      isMounted = false;
    };
  }, [slug]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="bg-gradient-to-br from-[#061c13] via-[#0d3b28] to-[#08291c] pt-16 pb-24">
          <ContentWidth>
            <div className="max-w-3xl space-y-4">
              <div className="h-4 w-48 animate-pulse rounded bg-white/15" />
              <div className="h-10 w-4/5 animate-pulse rounded-lg bg-white/15" />
              <div className="h-5 w-2/3 animate-pulse rounded bg-white/15" />
            </div>
          </ContentWidth>
        </div>

        <ContentWidth className="py-14">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-8">
              <div className="h-40 animate-pulse rounded-2xl bg-muted" />
              <div className="h-64 animate-pulse rounded-2xl bg-muted" />
            </div>
            <div className="lg:col-span-4">
              <div className="h-96 animate-pulse rounded-2xl bg-muted" />
            </div>
          </div>
        </ContentWidth>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="min-h-screen bg-background py-24">
        <ContentWidth>
          <div className="mx-auto max-w-xl rounded-2xl border border-border/90 bg-card p-8 sm:p-10 text-center shadow-[0_14px_36px_-14px_rgba(6,28,19,0.08)]">
            <h1 className="text-xl sm:text-2xl font-bold text-foreground">
              No encontramos este programa académico
            </h1>
            <p className="mt-2 text-xs sm:text-sm text-muted-foreground leading-relaxed">
              Es posible que el enlace haya cambiado o que el programa ya no se encuentre activo en
              nuestro catálogo actual.
            </p>
            <Link
              href="/cursos"
              className="mt-6 inline-flex h-11 items-center justify-center gap-2 rounded-full bg-primary px-6 text-xs sm:text-sm font-semibold text-primary-foreground transition-all hover:bg-primary/90 active:scale-95"
            >
              <IconArrowLeft className="size-4" stroke={2} />
              <span>Volver a Nuestros Cursos</span>
            </Link>
          </div>
        </ContentWidth>
      </div>
    );
  }

  const sortedModules = Array.isArray(course.modules)
    ? [...course.modules].sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
    : [];

  const modalityLabel = MODALITY_LABELS[course.modality] || 'Modalidad Virtual';
  const coverImage = course.image_url || createCoursePlaceholder(course.title);
  const whatsappMessage = encodeURIComponent(
    `Hola ICIPRO PERÚ, deseo recibir más información e inscribirme en el programa: "${course.title}"${
      course.course_code ? ` (Código: ${course.course_code})` : ''
    }.`,
  );
  const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${whatsappMessage}`;

  return (
    <div className="min-h-screen bg-background pb-20">
      {/* Cabecera Institucional */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#061c13] via-[#0d3b28] to-[#08291c] pt-12 pb-22 sm:pt-16 sm:pb-26 lg:pt-20 lg:pb-28 text-white">
        <div className="pointer-events-none absolute inset-0 select-none">
          <div className="absolute -top-24 right-1/4 h-80 w-96 rounded-full bg-emerald-400/15 blur-[110px]" />
          <div className="absolute bottom-0 left-10 h-64 w-64 rounded-full bg-teal-400/10 blur-[100px]" />
        </div>

        <ContentWidth className="relative z-10">
          <div className="max-w-4xl">
            {/* Breadcrumb */}
            <nav
              aria-label="Breadcrumb"
              className="mb-5 flex flex-wrap items-center gap-1.5 text-xs sm:text-sm font-medium text-emerald-300/90"
            >
              <Link href="/" className="hover:text-white transition-colors">
                Inicio
              </Link>
              <IconChevronRight className="size-3.5 text-emerald-400/70" stroke={2} />
              <Link href="/cursos" className="hover:text-white transition-colors">
                Nuestros Cursos
              </Link>
              <IconChevronRight className="size-3.5 text-emerald-400/70" stroke={2} />
              <span className="text-white line-clamp-1">{course.title}</span>
            </nav>

            {/* Etiquetas superiores */}
            <div className="mb-4 flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center rounded-full border border-emerald-400/30 bg-emerald-400/15 px-3.5 py-1 text-xs font-semibold text-emerald-200">
                {modalityLabel}
              </span>
              {course.course_code && (
                <span className="inline-flex items-center rounded-full border border-white/15 bg-white/10 px-3.5 py-1 text-xs font-medium text-white/90">
                  Código: {course.course_code}
                </span>
              )}
            </div>

            <motion.h1
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="text-2xl font-bold leading-tight text-white sm:text-4xl lg:text-[44px]"
            >
              {course.title}
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.1 }}
              className="mt-4 max-w-2xl text-sm sm:text-base lg:text-lg leading-relaxed text-emerald-100/85"
            >
              {course.description?.trim() ||
                'Programa de especialización diseñado para fortalecer tus competencias técnicas y profesionales con certificación verificable.'}
            </motion.p>
          </div>
        </ContentWidth>

        {/* Onda suave inferior */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 overflow-hidden leading-none">
          <svg
            viewBox="0 0 1440 48"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="h-6 w-full sm:h-9 lg:h-11"
            preserveAspectRatio="none"
          >
            <path
              d="M0 48H1440V30C1160 4 860 42 520 24C260 11 100 20 0 30V48Z"
              className="fill-background"
            />
          </svg>
        </div>
      </section>

      {/* Contenido Principal + Ficha Lateral */}
      <section className="pt-10 sm:pt-14">
        <ContentWidth>
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10 items-start">
            {/* Columna Izquierda (8 cols) */}
            <div className="space-y-10 sm:space-y-12 lg:col-span-8">
              {/* Sobre el Programa */}
              <div className="rounded-2xl border border-border/90 bg-card p-6 sm:p-8 shadow-[0_10px_28px_-14px_rgba(6,28,19,0.07)]">
                <h2 className="text-xl sm:text-2xl font-bold text-foreground">Sobre el Programa</h2>
                <p className="mt-3 text-sm sm:text-base leading-relaxed text-muted-foreground">
                  {course.description?.trim() ||
                    'Este programa brinda formación técnico-académica actualizada, articulando fundamentos teóricos con aplicación práctica orientada a los requerimientos actuales del mercado laboral.'}
                </p>

                {/* Beneficios */}
                <div className="mt-7 border-t border-border/80 pt-6">
                  <h3 className="text-sm sm:text-base font-bold text-foreground mb-4">
                    Beneficios del Programa
                  </h3>
                  <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                    {benefits.map((benefit) => (
                      <div
                        key={benefit}
                        className="flex items-start gap-3 rounded-xl border border-border/70 bg-secondary/35 p-3.5"
                      >
                        <IconCircleCheckFilled className="mt-0.5 size-5 shrink-0 text-primary" />
                        <span className="text-xs sm:text-[13px] font-medium leading-snug text-foreground/90">
                          {benefit}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Plan de Estudios / Módulos */}
              <div className="rounded-2xl border border-border/90 bg-card p-6 sm:p-8 shadow-[0_10px_28px_-14px_rgba(6,28,19,0.07)]">
                <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-xl sm:text-2xl font-bold text-foreground">
                      Estructura Curricular
                    </h2>
                    <p className="mt-1 text-xs sm:text-sm text-muted-foreground">
                      Contenido organizado por módulos de aprendizaje progresivo.
                    </p>
                  </div>

                  {sortedModules.length > 0 && (
                    <span className="rounded-full bg-secondary px-3.5 py-1 text-xs font-semibold text-primary">
                      {sortedModules.length} {sortedModules.length === 1 ? 'módulo' : 'módulos'}
                    </span>
                  )}
                </div>

                {sortedModules.length > 0 ? (
                  <Accordion
                    type="single"
                    collapsible
                    defaultValue="mod-0"
                    className="divide-y divide-border rounded-xl border border-border/80 overflow-hidden"
                  >
                    {sortedModules.map((mod, idx) => (
                      <AccordionItem
                        key={`${mod.title}-${idx}`}
                        value={`mod-${idx}`}
                        className="border-none px-4 sm:px-6 bg-background/40"
                      >
                        <AccordionTrigger className="py-4 text-left text-sm sm:text-base font-semibold text-foreground hover:text-primary hover:no-underline">
                          <div className="flex items-center gap-3 pr-2">
                            <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-secondary text-xs font-bold text-primary">
                              {String(idx + 1).padStart(2, '0')}
                            </span>
                            <span>{mod.title}</span>
                          </div>
                        </AccordionTrigger>
                        <AccordionContent className="pb-5 pl-10 text-xs sm:text-sm text-muted-foreground leading-relaxed">
                          {Array.isArray(mod.topics) && mod.topics.length > 0 ? (
                            <ul className="list-disc space-y-1.5 pl-4">
                              {mod.topics.map((topic, tIdx) => (
                                <li key={tIdx}>{topic}</li>
                              ))}
                            </ul>
                          ) : (
                            <p>
                              {mod.description ||
                                'Sesiones teóricas y prácticas, evaluación aplicada y material complementario en el aula virtual.'}
                            </p>
                          )}
                        </AccordionContent>
                      </AccordionItem>
                    ))}
                  </Accordion>
                ) : (
                  <div className="rounded-xl border border-border/80 bg-secondary/30 p-5 text-xs sm:text-sm text-muted-foreground leading-relaxed">
                    El temario detallado y cronograma de sesiones se entregan al momento de
                    solicitar información o formalizar tu matrícula con nuestros asesores
                    académicos.
                  </div>
                )}
              </div>
            </div>

            {/* Columna Derecha: Tarjeta Fija sin Precios (4 cols) */}
            <aside className="lg:col-span-4">
              <div className="sticky top-24 overflow-hidden rounded-2xl border border-border/90 bg-card shadow-[0_18px_40px_-15px_rgba(6,28,19,0.12)]">
                {/* Imagen de portada */}
                <div className="relative aspect-[16/10] w-full bg-muted">
                  <Image
                    src={coverImage}
                    alt={course.title}
                    fill
                    sizes="(max-width: 1024px) 100vw, 33vw"
                    className="object-cover"
                  />
                </div>

                <div className="p-6 space-y-6">
                  <div>
                    <h3 className="text-base sm:text-lg font-bold text-foreground">
                      Información del Programa
                    </h3>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Matrículas abiertas e inicio inmediato en aula virtual.
                    </p>
                  </div>

                  {/* Ficha técnica */}
                  <div className="space-y-3.5 border-y border-border/80 py-5">
                    {course.course_code && (
                      <InfoRow
                        icon={<IconHash className="size-4.5" stroke={1.75} />}
                        label="Código"
                        value={course.course_code}
                      />
                    )}
                    <InfoRow
                      icon={<IconDeviceLaptop className="size-4.5" stroke={1.75} />}
                      label="Modalidad"
                      value={modalityLabel.replace('Modalidad ', '')}
                    />
                    <InfoRow
                      icon={<IconBook2 className="size-4.5" stroke={1.75} />}
                      label="Contenido"
                      value={
                        sortedModules.length > 0
                          ? `${sortedModules.length} Módulos`
                          : 'Programa Integral'
                      }
                    />
                    <InfoRow
                      icon={<IconCertificate className="size-4.5" stroke={1.75} />}
                      label="Certificación"
                      value="Digital con QR"
                    />
                    <InfoRow
                      icon={<IconShieldCheck className="size-4.5" stroke={1.75} />}
                      label="Validación"
                      value="Registro en línea"
                    />
                  </div>

                  {/* Botones de Acción */}
                  <div className="space-y-3">
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-11 sm:h-12 w-full items-center justify-center gap-2 rounded-full bg-primary px-6 text-xs sm:text-sm font-semibold text-primary-foreground shadow-sm transition-all hover:bg-primary/90 active:scale-95"
                    >
                      <IconBrandWhatsapp className="size-5" stroke={1.9} />
                      <span>Solicitar inscripción</span>
                    </a>

                    <Link
                      href="/contacto"
                      className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full border border-border bg-background px-6 text-xs sm:text-sm font-semibold text-foreground transition-colors hover:border-primary hover:bg-secondary/60"
                    >
                      <IconFileText className="size-4 text-primary" stroke={1.8} />
                      <span>Consultar a un asesor</span>
                      <IconArrowRight className="size-4 text-primary" stroke={1.8} />
                    </Link>
                  </div>
                </div>
              </div>
            </aside>
          </div>
        </ContentWidth>
      </section>
    </div>
  );
}

function InfoRow({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3 text-xs sm:text-sm">
      <div className="flex items-center gap-2.5 text-muted-foreground">
        <span className="text-primary">{icon}</span>
        <span>{label}</span>
      </div>
      <span className="font-semibold text-foreground text-right">{value}</span>
    </div>
  );
}
