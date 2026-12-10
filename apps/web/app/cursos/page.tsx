'use client';

import React, { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  IconBook2,
  IconCertificate,
  IconChevronLeft,
  IconChevronRight,
  IconRotateClockwise,
  IconSearch,
  IconStarFilled,
  IconX,
} from '@tabler/icons-react';
import { Button } from '@/components/ui/button';
import { ContentWidth } from '@/components/ContentWidth';
import { _Hero } from '@/sections/_Hero';

interface ApiCourse {
  id: string;
  title: string;
  description: string | null;
  course_code: string;
  image_url: string | null;
  modality: 'online' | 'in_person' | 'hybrid';
  modules?: { title: string; order?: number }[];
}

export interface CourseItem {
  id: string;
  title: string;
  description: string;
  code: string;
  category: string;
  duration: string;
  rating: string;
  href: string;
  image: string;
}

const PLATFORM_URL = process.env.NEXT_PUBLIC_PLATFORM_URL;
const ITEMS_PER_PAGE = 9;

const MODALITY_LABELS: Record<ApiCourse['modality'], string> = {
  online: 'Modalidad Virtual',
  in_person: 'Modalidad Presencial',
  hybrid: 'Modalidad Híbrida',
};

const createCoursePlaceholder = (accent: string, bg: string) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500" fill="none">
      <rect width="800" height="500" fill="${bg}"/>
      <circle cx="660" cy="110" r="180" fill="${accent}" fill-opacity="0.16"/>
      <circle cx="150" cy="420" r="160" fill="${accent}" fill-opacity="0.12"/>
      <rect x="260" y="135" width="280" height="190" rx="18" fill="#ffffff" fill-opacity="0.1" stroke="#ffffff" stroke-opacity="0.22" stroke-width="2"/>
      <rect x="292" y="170" width="130" height="14" rx="7" fill="${accent}" fill-opacity="0.85"/>
      <rect x="292" y="200" width="216" height="10" rx="5" fill="#ffffff" fill-opacity="0.45"/>
      <rect x="292" y="222" width="180" height="10" rx="5" fill="#ffffff" fill-opacity="0.3"/>
      <rect x="292" y="264" width="96" height="28" rx="14" fill="${accent}"/>
      <text x="400" y="382" text-anchor="middle" fill="#ffffff" fill-opacity="0.7" font-family="system-ui, sans-serif" font-size="18" font-weight="600">ICIPRO PERÚ</text>
    </svg>`,
  )}`;

const PLACEHOLDER_PALETTES = [
  { accent: '#34d399', bg: '#0b3826' },
  { accent: '#6ee7b7', bg: '#0e4431' },
  { accent: '#34d399', bg: '#093022' },
];

function mapApiCourseToItem(course: ApiCourse, index: number): CourseItem {
  const palette = PLACEHOLDER_PALETTES[index % PLACEHOLDER_PALETTES.length];
  const modulesCount = Array.isArray(course.modules) ? course.modules.length : 0;
  const slug = (course.course_code || course.id).toLowerCase();

  return {
    id: course.id,
    title: course.title,
    description:
      course.description?.trim() ||
      'Programa especializado con enfoque práctico y certificación institucional verificable.',
    code: course.course_code || '',
    category: MODALITY_LABELS[course.modality] || 'Especialización',
    duration: modulesCount > 0 ? `${modulesCount} módulos` : 'Acceso inmediato',
    rating: '5.0',
    href: `/cursos/${slug}`,
    image: course.image_url || createCoursePlaceholder(palette.accent, palette.bg),
  };
}

function getPaginationRange(currentPage: number, totalPages: number): (number | 'ellipsis')[] {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }

  if (currentPage <= 3) {
    return [1, 2, 3, 4, 'ellipsis', totalPages];
  }

  if (currentPage >= totalPages - 2) {
    return [1, 'ellipsis', totalPages - 3, totalPages - 2, totalPages - 1, totalPages];
  }

  return [1, 'ellipsis', currentPage - 1, currentPage, currentPage + 1, 'ellipsis', totalPages];
}

function CoursesCatalog() {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get('q') || '';
  const catalogTopRef = useRef<HTMLDivElement>(null);

  const [courses, setCourses] = useState<CourseItem[]>([]);
  const [searchTerm, setSearchTerm] = useState(initialQuery);
  const [currentPage, setCurrentPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    async function loadCourses() {
      try {
        const res = await fetch(`${PLATFORM_URL}/api/public/courses`, {
          cache: 'no-store',
        });
        const json = await res.json();

        if (isMounted && res.ok && json.success && Array.isArray(json.data)) {
          const mapped = json.data.map((item: ApiCourse, idx: number) =>
            mapApiCourseToItem(item, idx),
          );
          setCourses(mapped);
        }
      } catch (error) {
        console.error('Error al cargar el catálogo de cursos:', error);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    loadCourses();
    return () => {
      isMounted = false;
    };
  }, []);

  const filteredCourses = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    if (!query) return courses;

    return courses.filter(
      (course) =>
        course.title.toLowerCase().includes(query) ||
        course.description.toLowerCase().includes(query) ||
        course.category.toLowerCase().includes(query) ||
        course.code.toLowerCase().includes(query),
    );
  }, [courses, searchTerm]);

  const totalPages = Math.max(1, Math.ceil(filteredCourses.length / ITEMS_PER_PAGE));

  const paginatedCourses = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredCourses.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredCourses, currentPage]);

  const paginationItems = useMemo(
    () => getPaginationRange(currentPage, totalPages),
    [currentPage, totalPages],
  );

  const handleSearchChange = (value: string) => {
    setSearchTerm(value);
    setCurrentPage(1);
  };

  const handlePageChange = (page: number) => {
    const nextPage = Math.max(1, Math.min(totalPages, page));
    if (nextPage === currentPage) return;

    setCurrentPage(nextPage);
    if (catalogTopRef.current) {
      const top = catalogTopRef.current.getBoundingClientRect().top + window.scrollY - 96;
      window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
    }
  };

  const startItem = filteredCourses.length === 0 ? 0 : (currentPage - 1) * ITEMS_PER_PAGE + 1;
  const endItem = Math.min(currentPage * ITEMS_PER_PAGE, filteredCourses.length);

  return (
    <ContentWidth className="py-12 sm:py-16 lg:py-20">
      <div ref={catalogTopRef} />

      {/* Buscador de ancho completo */}
      <div className="mb-8 sm:mb-10">
        <div className="relative w-full">
          <IconSearch
            className="pointer-events-none absolute left-4 sm:left-5 top-1/2 size-5 -translate-y-1/2 text-primary"
            stroke={1.8}
          />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => handleSearchChange(e.target.value)}
            placeholder="Buscar curso, diplomado o especialidad por nombre..."
            aria-label="Buscar cursos"
            className="h-12 sm:h-14 w-full rounded-2xl border border-border/90 bg-card pl-12 sm:pl-14 pr-12 text-sm sm:text-base text-foreground placeholder:text-muted-foreground shadow-[0_10px_28px_-12px_rgba(6,28,19,0.08)] transition-colors focus:border-primary focus:outline-none"
          />
          {searchTerm && (
            <button
              type="button"
              onClick={() => handleSearchChange('')}
              aria-label="Limpiar búsqueda"
              className="absolute right-3.5 sm:right-4 top-1/2 -translate-y-1/2 flex size-8 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground cursor-pointer"
            >
              <IconX className="size-4" stroke={2} />
            </button>
          )}
        </div>

        {/* Contador de resultados */}
        {!isLoading && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm text-muted-foreground">
            <p>
              Mostrando{' '}
              <span className="font-semibold text-foreground tabular-nums">
                {startItem}–{endItem}
              </span>{' '}
              de{' '}
              <span className="font-semibold text-foreground tabular-nums">
                {filteredCourses.length}
              </span>{' '}
              {filteredCourses.length === 1 ? 'programa disponible' : 'programas disponibles'}
            </p>
            {searchTerm && (
              <button
                type="button"
                onClick={() => handleSearchChange('')}
                className="font-medium text-primary hover:underline underline-offset-4 cursor-pointer"
              >
                Limpiar búsqueda
              </button>
            )}
          </div>
        )}
      </div>

      {/* Grilla de Cursos */}
      {isLoading ? (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-7">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="flex flex-col rounded-2xl border border-border/80 bg-card p-4 shadow-[0_12px_32px_-14px_rgba(6,28,19,0.08)]"
            >
              <div className="aspect-[16/10] w-full animate-pulse rounded-xl bg-muted" />
              <div className="space-y-3 pt-4 px-1">
                <div className="h-6 w-28 animate-pulse rounded-full bg-muted" />
                <div className="h-5 w-4/5 animate-pulse rounded bg-muted" />
                <div className="h-4 w-full animate-pulse rounded bg-muted" />
                <div className="mt-4 h-9 w-full animate-pulse rounded-lg bg-muted" />
              </div>
            </div>
          ))}
        </div>
      ) : paginatedCourses.length === 0 ? (
        <div className="rounded-2xl border border-border/90 bg-card px-6 py-14 text-center shadow-[0_12px_30px_-14px_rgba(6,28,19,0.08)]">
          <p className="text-base sm:text-lg font-bold text-foreground">
            No encontramos programas para «{searchTerm}»
          </p>
          <p className="mx-auto mt-1.5 max-w-md text-xs sm:text-sm text-muted-foreground leading-relaxed">
            Intenta buscar con otras palabras clave o revisa el catálogo completo de programas
            disponibles.
          </p>
          <button
            type="button"
            onClick={() => handleSearchChange('')}
            className="mt-5 inline-flex h-10 items-center justify-center gap-2 rounded-full bg-primary px-6 text-xs sm:text-sm font-semibold text-primary-foreground transition-all hover:bg-primary/90 active:scale-95 cursor-pointer"
          >
            <IconRotateClockwise className="size-4" stroke={2} />
            <span>Ver todos los programas</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-7">
          {paginatedCourses.map((course, index) => (
            <motion.article
              key={course.id}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: Math.min(index * 0.05, 0.3) }}
              className="group flex flex-col rounded-2xl border border-border/80 bg-card p-4 shadow-[0_12px_32px_-14px_rgba(6,28,19,0.1)] transition-all duration-300 hover:-translate-y-1.5 hover:border-primary/30 hover:shadow-[0_20px_40px_-14px_rgba(6,28,19,0.18)]"
            >
              {/* Imagen del curso */}
              <Link
                href={course.href}
                className="relative block aspect-[16/10] w-full overflow-hidden rounded-xl bg-muted"
              >
                <Image
                  src={course.image}
                  alt={course.title}
                  fill
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </Link>

              {/* Contenido */}
              <div className="flex flex-1 flex-col pt-4 px-1">
                <div>
                  <span className="inline-block rounded-full bg-secondary px-3 py-1 text-xs font-medium text-primary">
                    {course.category}
                  </span>
                </div>

                <h2 className="mt-3 text-base sm:text-[17px] font-bold leading-snug text-foreground transition-colors group-hover:text-primary line-clamp-2">
                  <Link href={course.href}>{course.title}</Link>
                </h2>

                <p className="mt-2 text-xs sm:text-[13px] leading-relaxed text-muted-foreground line-clamp-2">
                  {course.description}
                </p>

                <div className="mt-4 flex items-center gap-4 text-xs text-muted-foreground">
                  <span className="inline-flex items-center gap-1.5">
                    <IconBook2 className="size-3.5 text-primary" stroke={1.75} />
                    {course.duration}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <IconCertificate className="size-3.5 text-primary" stroke={1.75} />
                    Certificación QR
                  </span>
                </div>

                <div className="mt-auto pt-5">
                  <div className="flex items-center justify-between gap-2 border-t border-border/80 pt-4">
                    <div
                      className="flex items-center gap-1"
                      aria-label={`Calificación ${course.rating} de 5 estrellas`}
                    >
                      <div className="flex items-center gap-0.5 text-amber-400">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <IconStarFilled key={i} className="size-4" />
                        ))}
                      </div>
                      <span className="ml-1 text-xs font-medium text-muted-foreground">
                        ({course.rating})
                      </span>
                    </div>

                    <Button
                      asChild
                      variant="outline"
                      size="sm"
                      className="rounded-full border-border px-4 text-xs font-medium text-foreground transition-all duration-200 hover:border-primary hover:bg-primary hover:text-primary-foreground"
                    >
                      <Link href={course.href}>Ver más detalles</Link>
                    </Button>
                  </div>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      )}

      {/* Paginación con rango inteligente */}
      {!isLoading && totalPages > 1 && (
        <nav
          aria-label="Paginación de cursos"
          className="mt-12 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-border/70 pt-6"
        >
          <p className="text-xs text-muted-foreground">
            Página <span className="font-semibold text-foreground">{currentPage}</span> de{' '}
            <span className="font-semibold text-foreground">{totalPages}</span>
          </p>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
              aria-label="Página anterior"
              className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full border border-border bg-card px-3.5 sm:px-4 text-xs font-semibold text-foreground transition-colors hover:border-primary hover:bg-secondary/60 disabled:opacity-45 disabled:pointer-events-none cursor-pointer"
            >
              <IconChevronLeft className="size-4" stroke={2} />
              <span className="hidden sm:inline">Anterior</span>
            </button>

            <div className="flex items-center gap-1">
              {paginationItems.map((item, idx) =>
                item === 'ellipsis' ? (
                  <span
                    key={`ellipsis-${idx}`}
                    className="flex size-9 sm:size-10 items-center justify-center text-xs font-semibold text-muted-foreground select-none"
                  >
                    ...
                  </span>
                ) : (
                  <button
                    key={item}
                    type="button"
                    onClick={() => handlePageChange(item)}
                    aria-current={item === currentPage ? 'page' : undefined}
                    className={`flex size-9 sm:size-10 items-center justify-center rounded-full text-xs font-semibold tabular-nums transition-colors cursor-pointer ${
                      item === currentPage
                        ? 'bg-primary text-primary-foreground shadow-sm'
                        : 'border border-border bg-card text-foreground hover:border-primary hover:bg-secondary/60'
                    }`}
                  >
                    {item}
                  </button>
                ),
              )}
            </div>

            <button
              type="button"
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
              aria-label="Página siguiente"
              className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full border border-border bg-card px-3.5 sm:px-4 text-xs font-semibold text-foreground transition-colors hover:border-primary hover:bg-secondary/60 disabled:opacity-45 disabled:pointer-events-none cursor-pointer"
            >
              <span className="hidden sm:inline">Siguiente</span>
              <IconChevronRight className="size-4" stroke={2} />
            </button>
          </div>
        </nav>
      )}
    </ContentWidth>
  );
}

export default function CoursesPage() {
  return (
    <div className="min-h-screen bg-background">
      <_Hero
        image="/courses-hero.png"
        imageAlt="Nuestros Cursos ICIPRO PERÚ"
        currentPage="Nuestros Cursos"
        title="Domina las competencias del mañana"
        description="Programas de especialización diseñados y liderados por especialistas. Adquiere las herramientas técnicas que el sector público y privado demandan hoy."
      />

      <Suspense
        fallback={
          <div className="py-20 text-center text-sm text-muted-foreground">
            Cargando catálogo de programas...
          </div>
        }
      >
        <CoursesCatalog />
      </Suspense>
    </div>
  );
}
