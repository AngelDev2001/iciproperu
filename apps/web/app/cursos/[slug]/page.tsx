'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  IconArrowLeft,
  IconArrowUpRight,
  IconBook2,
  IconBrandWhatsapp,
  IconCategory,
  IconCertificate,
  IconCheck,
  IconDeviceLaptop,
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
import { CourseCover } from '@/components/CourseCover';
import { _Hero } from '@/sections/_Hero';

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
  category?: {
    id: string;
    name: string;
    slug: string;
  } | null;
  modules?: ApiCourseModule[];
}

const PLATFORM_URL = (
  process.env.NEXT_PUBLIC_PLATFORM_URL || 'https://platform.iciproperu.com'
).replace(/\/$/, '');
const WHATSAPP_NUMBER = '51947979136';

const MODALITY_LABELS: Record<ApiCourse['modality'], string> = {
  online: 'Virtual',
  in_person: 'Presencial',
  hybrid: 'Híbrida',
};

const programHighlights = [
  'Certificado digital con código único y validación QR en línea.',
  'Acceso al aula virtual las 24 horas y material descargable por módulo.',
  'Sesiones dictadas por profesionales con experiencia en el sector.',
  'Soporte académico directo durante todo el desarrollo del curso.',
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
        <_Hero
          image="/courses-hero.png"
          imageAlt="Cargando programa"
          currentPage="Nuestros Cursos"
          title="Cargando programa..."
          description="Obteniendo la información académica y el plan de estudios."
        />
        <ContentWidth className="py-14">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-8">
              <div className="h-44 animate-pulse rounded-2xl bg-muted/70" />
              <div className="h-72 animate-pulse rounded-2xl bg-muted/70" />
            </div>
            <div className="lg:col-span-4">
              <div className="h-96 animate-pulse rounded-2xl bg-muted/70" />
            </div>
          </div>
        </ContentWidth>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="min-h-screen bg-background">
        <_Hero
          image="/courses-hero.png"
          imageAlt="Programa no encontrado"
          currentPage="Nuestros Cursos"
          title="Programa no disponible"
          description="No encontramos el curso solicitado en nuestro catálogo actual."
        />
        <ContentWidth className="py-16">
          <div className="mx-auto max-w-lg rounded-2xl border border-border bg-card p-8 text-center">
            <h2 className="text-lg font-bold text-foreground">
              Este enlace no corresponde a un programa activo
            </h2>
            <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
              Revisa los cursos y diplomados vigentes en nuestro catálogo general.
            </p>
            <Link
              href="/cursos"
              className="mt-6 inline-flex h-11 items-center justify-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
            >
              <IconArrowLeft className="size-4" stroke={2} />
              <span>Ver todos los cursos</span>
            </Link>
          </div>
        </ContentWidth>
      </div>
    );
  }

  const sortedModules = Array.isArray(course.modules)
    ? [...course.modules].sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
    : [];

  const modalityLabel = MODALITY_LABELS[course.modality] || 'Virtual';

  const whatsappMessage = encodeURIComponent(
    `Hola ICIPRO PERÚ, quisiera información e inscribirme en: "${course.title}"${
      course.course_code ? ` (${course.course_code})` : ''
    }.`,
  );
  const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${whatsappMessage}`;

  return (
    <div className="min-h-screen bg-background pb-20">
      <_Hero
        image="/courses-hero.png"
        imageAlt={course.title}
        currentPage="Nuestros Cursos"
        title={course.title}
        description={
          course.description?.trim() ||
          'Programa de capacitación y especialización con certificación institucional verificable.'
        }
      />

      <section className="pt-10 sm:pt-14">
        <ContentWidth>
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10 items-start">
            {/* Columna Izquierda */}
            <div className="space-y-8 sm:space-y-10 lg:col-span-8">
              {/* Qué incluye el programa */}
              <div className="rounded-2xl border border-border bg-card p-6 sm:p-8">
                <h2 className="text-lg sm:text-xl font-bold text-foreground">
                  ¿Qué incluye este programa?
                </h2>
                <p className="mt-1.5 text-xs sm:text-sm text-muted-foreground">
                  Metodología práctica orientada a la aplicación laboral y certificación
                  verificable.
                </p>

                <ul className="mt-6 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                  {programHighlights.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-3 rounded-xl border border-border/70 bg-background p-4"
                    >
                      <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-secondary text-primary">
                        <IconCheck className="size-3.5" stroke={2.4} />
                      </span>
                      <span className="text-xs sm:text-sm leading-relaxed text-foreground/90">
                        {item}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Módulos del Programa */}
              <div className="rounded-2xl border border-border bg-card p-6 sm:p-8">
                <div className="mb-5 flex items-baseline justify-between gap-4">
                  <h2 className="text-lg sm:text-xl font-bold text-foreground">Plan de Estudios</h2>
                  {sortedModules.length > 0 && (
                    <span className="text-xs sm:text-sm font-medium text-muted-foreground">
                      {sortedModules.length} {sortedModules.length === 1 ? 'módulo' : 'módulos'}
                    </span>
                  )}
                </div>

                {sortedModules.length > 0 ? (
                  <Accordion
                    type="single"
                    collapsible
                    defaultValue="mod-0"
                    className="divide-y divide-border rounded-xl border border-border overflow-hidden"
                  >
                    {sortedModules.map((mod, idx) => (
                      <AccordionItem
                        key={`${mod.title}-${idx}`}
                        value={`mod-${idx}`}
                        className="border-none px-4 sm:px-6 bg-background/50"
                      >
                        <AccordionTrigger className="py-4 text-left text-sm sm:text-[15px] font-semibold text-foreground hover:text-primary hover:no-underline">
                          <span>{mod.title}</span>
                        </AccordionTrigger>
                        <AccordionContent className="pb-5 text-xs sm:text-sm text-muted-foreground leading-relaxed">
                          {Array.isArray(mod.topics) && mod.topics.length > 0 ? (
                            <ul className="list-disc space-y-1.5 pl-4">
                              {mod.topics.map((topic, tIdx) => (
                                <li key={tIdx}>{topic}</li>
                              ))}
                            </ul>
                          ) : (
                            <p>
                              {mod.description ||
                                'Desarrollo de sesiones, material de lectura y evaluación práctica en el aula virtual.'}
                            </p>
                          )}
                        </AccordionContent>
                      </AccordionItem>
                    ))}
                  </Accordion>
                ) : (
                  <div className="rounded-xl border border-border/80 bg-muted/30 p-5 text-xs sm:text-sm text-muted-foreground leading-relaxed">
                    El sílabo detallado y las fechas de inicio se envían directamente al solicitar
                    información con nuestro equipo académico.
                  </div>
                )}
              </div>
            </div>

            {/* Columna Derecha: Ficha Resumen */}
            <aside className="lg:col-span-4">
              <div className="sticky top-24 overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
                <CourseCover
                  imageUrl={course.image_url}
                  title={course.title}
                  sizes="(max-width: 1024px) 100vw, 33vw"
                />

                <div className="p-6 space-y-6">
                  <div>
                    <h3 className="text-base sm:text-lg font-bold text-foreground">
                      Ficha del Programa
                    </h3>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Inscripciones abiertas con acceso al aula virtual.
                    </p>
                  </div>

                  <dl className="space-y-3.5 border-y border-border py-5 text-xs sm:text-sm">
                    {course.course_code && (
                      <InfoRow
                        icon={<IconHash className="size-4" stroke={1.8} />}
                        label="Código"
                        value={course.course_code}
                      />
                    )}
                    {course.category?.name && (
                      <div className="flex items-start justify-between gap-3">
                        <dt className="flex shrink-0 items-center gap-2 text-muted-foreground">
                          <span className="text-primary">
                            <IconCategory className="size-4" stroke={1.8} />
                          </span>
                          <span>Área</span>
                        </dt>
                        <dd className="text-right">
                          <Link
                            href={`/cursos?area=${encodeURIComponent(course.category.slug)}`}
                            className="font-semibold text-foreground hover:text-primary transition-colors line-clamp-2"
                          >
                            {course.category.name}
                          </Link>
                        </dd>
                      </div>
                    )}
                    <InfoRow
                      icon={<IconDeviceLaptop className="size-4" stroke={1.8} />}
                      label="Modalidad"
                      value={modalityLabel}
                    />
                    <InfoRow
                      icon={<IconBook2 className="size-4" stroke={1.8} />}
                      label="Estructura"
                      value={
                        sortedModules.length > 0
                          ? `${sortedModules.length} ${sortedModules.length === 1 ? 'módulo' : 'módulos'}`
                          : 'Por módulos'
                      }
                    />
                    <InfoRow
                      icon={<IconCertificate className="size-4" stroke={1.8} />}
                      label="Certificado"
                      value="Digital con QR"
                    />
                    <InfoRow
                      icon={<IconShieldCheck className="size-4" stroke={1.8} />}
                      label="Validación"
                      value="En línea"
                    />
                  </dl>

                  <div className="space-y-2.5">
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-primary px-6 text-xs sm:text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 active:scale-[0.99]"
                    >
                      <IconBrandWhatsapp className="size-5" stroke={1.9} />
                      <span>Inscribirme por WhatsApp</span>
                    </a>

                    <Link
                      href="/contacto"
                      className="inline-flex h-11 w-full items-center justify-center gap-1.5 rounded-full border border-border bg-background px-6 text-xs sm:text-sm font-medium text-foreground transition-colors hover:border-primary hover:bg-secondary/50"
                    >
                      <span>Solicitar más información</span>
                      <IconArrowUpRight className="size-4 text-primary" stroke={1.8} />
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
    <div className="flex items-center justify-between gap-3">
      <dt className="flex items-center gap-2 text-muted-foreground">
        <span className="text-primary">{icon}</span>
        <span>{label}</span>
      </dt>
      <dd className="font-semibold text-foreground text-right">{value}</dd>
    </div>
  );
}
