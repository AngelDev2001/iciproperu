'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  IconAdjustmentsHorizontal,
  IconBook2,
  IconCertificate,
  IconCheck,
  IconRotateClockwise,
  IconSearch,
  IconStarFilled,
  IconX,
} from '@tabler/icons-react';
import { Button } from '@/components/ui/button';
import { ContentWidth } from '@/components/ContentWidth';

interface ApiCategory {
  id: string;
  name: string;
  slug: string;
  coursesCount: number;
}

interface ApiCourse {
  id: string;
  title: string;
  description: string | null;
  course_code: string;
  category_id: string | null;
  image_url: string | null;
  modality: 'online' | 'in_person' | 'hybrid';
  category?: {
    id: string;
    name: string;
    slug: string;
  } | null;
  modules?: { title: string; order?: number }[];
}

const PLATFORM_URL = (
  process.env.NEXT_PUBLIC_PLATFORM_URL || 'https://platform.iciproperu.com'
).replace(/\/$/, '');

const MODALITY_OPTIONS: { value: 'all' | ApiCourse['modality']; label: string }[] = [
  { value: 'all', label: 'Todas las modalidades' },
  { value: 'online', label: 'Virtual' },
  { value: 'in_person', label: 'Presencial' },
  { value: 'hybrid', label: 'Híbrida' },
];

const MODALITY_BADGE: Record<ApiCourse['modality'], string> = {
  online: 'Virtual',
  in_person: 'Presencial',
  hybrid: 'Híbrida',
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
      <text x="400" y="382" text-anchor="middle" fill="#ffffff" fill-opacity="0.75" font-family="system-ui, sans-serif" font-size="16" font-weight="600">${title.slice(0, 30)}</text>
    </svg>`,
  )}`;

export function CoursesCatalog() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const areaParam = searchParams.get('area') || 'all';

  const [courses, setCourses] = useState<ApiCourse[]>([]);
  const [categories, setCategories] = useState<ApiCategory[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [selectedArea, setSelectedArea] = useState<string>(areaParam);
  const [selectedModality, setSelectedModality] = useState<'all' | ApiCourse['modality']>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  useEffect(() => {
    setSelectedArea(areaParam);
  }, [areaParam]);

  useEffect(() => {
    let isMounted = true;

    async function fetchCatalogData() {
      try {
        const [coursesRes, categoriesRes] = await Promise.all([
          fetch(`${PLATFORM_URL}/api/public/courses`, { cache: 'no-store' }),
          fetch(`${PLATFORM_URL}/api/public/categories`, { cache: 'no-store' }),
        ]);

        const [coursesJson, categoriesJson] = await Promise.all([
          coursesRes.json(),
          categoriesRes.json(),
        ]);

        if (!isMounted) return;

        if (coursesRes.ok && coursesJson.success && Array.isArray(coursesJson.data)) {
          setCourses(coursesJson.data);
        }
        if (categoriesRes.ok && categoriesJson.success && Array.isArray(categoriesJson.data)) {
          setCategories(categoriesJson.data);
        }
      } catch (error) {
        console.error('Error al cargar catálogo:', error);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    fetchCatalogData();
    return () => {
      isMounted = false;
    };
  }, []);

  const handleAreaChange = (slug: string) => {
    setSelectedArea(slug);
    const params = new URLSearchParams(searchParams.toString());
    if (slug === 'all') {
      params.delete('area');
    } else {
      params.set('area', slug);
    }
    const queryString = params.toString();
    router.replace(queryString ? `/cursos?${queryString}` : '/cursos', { scroll: false });
  };

  const handleResetFilters = () => {
    setSelectedArea('all');
    setSelectedModality('all');
    setSearchQuery('');
    router.replace('/cursos', { scroll: false });
  };

  const filteredCourses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return courses.filter((course) => {
      if (selectedArea !== 'all' && course.category?.slug !== selectedArea) {
        return false;
      }

      if (selectedModality !== 'all' && course.modality !== selectedModality) {
        return false;
      }

      if (q) {
        const inTitle = course.title.toLowerCase().includes(q);
        const inCode = course.course_code?.toLowerCase().includes(q);
        const inDesc = course.description?.toLowerCase().includes(q);
        const inCat = course.category?.name.toLowerCase().includes(q);
        if (!inTitle && !inCode && !inDesc && !inCat) return false;
      }

      return true;
    });
  }, [courses, selectedArea, selectedModality, searchQuery]);

  const hasActiveFilters =
    selectedArea !== 'all' || selectedModality !== 'all' || searchQuery.trim().length > 0;

  return (
    <section className="w-full bg-background py-12 sm:py-16">
      <ContentWidth>
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          {/* Botón toggle de filtros en móvil */}
          <div className="flex items-center justify-between gap-3 lg:hidden">
            <Button
              type="button"
              variant="outline"
              onClick={() => setMobileFiltersOpen((prev) => !prev)}
              className="gap-2 rounded-xl"
            >
              <IconAdjustmentsHorizontal className="size-4 text-primary" stroke={1.8} />
              <span>Filtrar programas</span>
              {hasActiveFilters && <span className="ml-1 flex size-2 rounded-full bg-primary" />}
            </Button>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="text-xs font-medium text-primary hover:underline cursor-pointer"
              >
                Limpiar filtros
              </button>
            )}
          </div>

          {/* PANEL DE FILTROS IZQUIERDO (3 cols) */}
          <aside
            className={`${
              mobileFiltersOpen ? 'block' : 'hidden'
            } lg:block lg:col-span-3 lg:sticky lg:top-24`}
          >
            <div className="rounded-2xl border border-border/90 bg-card p-5 shadow-[0_10px_28px_-14px_rgba(6,28,19,0.08)] space-y-6">
              <div className="flex items-center justify-between border-b border-border/80 pb-3.5">
                <div className="flex items-center gap-2">
                  <IconAdjustmentsHorizontal className="size-4.5 text-primary" stroke={1.8} />
                  <h2 className="text-sm font-bold text-foreground">Filtros</h2>
                </div>

                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline cursor-pointer"
                  >
                    <IconRotateClockwise className="size-3.5" stroke={1.8} />
                    <span>Limpiar</span>
                  </button>
                )}
              </div>

              {/* Filtro por Área Académica */}
              <div className="space-y-2.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Áreas Académicas
                </h3>

                <div className="space-y-1">
                  <button
                    type="button"
                    onClick={() => handleAreaChange('all')}
                    className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs sm:text-[13px] transition-colors cursor-pointer ${
                      selectedArea === 'all'
                        ? 'bg-primary font-semibold text-primary-foreground'
                        : 'text-foreground/85 hover:bg-secondary/70'
                    }`}
                  >
                    <span>Todas las áreas</span>
                    <span
                      className={`text-[11px] tabular-nums ${
                        selectedArea === 'all'
                          ? 'text-primary-foreground/85'
                          : 'text-muted-foreground'
                      }`}
                    >
                      {courses.length}
                    </span>
                  </button>

                  {categories.map((cat) => {
                    const isSelected = selectedArea === cat.slug;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => handleAreaChange(cat.slug)}
                        className={`flex w-full items-start justify-between gap-2 rounded-xl px-3 py-2 text-left text-xs sm:text-[13px] transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-primary font-semibold text-primary-foreground'
                            : 'text-foreground/85 hover:bg-secondary/70'
                        }`}
                      >
                        <span className="line-clamp-2 leading-snug">{cat.name}</span>
                        <span
                          className={`shrink-0 text-[11px] tabular-nums ${
                            isSelected ? 'text-primary-foreground/85' : 'text-muted-foreground'
                          }`}
                        >
                          {cat.coursesCount}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Filtro por Modalidad */}
              <div className="space-y-2.5 border-t border-border/80 pt-5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Modalidad
                </h3>

                <div className="space-y-1.5">
                  {MODALITY_OPTIONS.map((opt) => {
                    const isSelected = selectedModality === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setSelectedModality(opt.value)}
                        className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs sm:text-[13px] transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-secondary font-semibold text-primary'
                            : 'text-foreground/85 hover:bg-secondary/50'
                        }`}
                      >
                        <span
                          className={`flex size-4 shrink-0 items-center justify-center rounded-md border ${
                            isSelected
                              ? 'border-primary bg-primary text-primary-foreground'
                              : 'border-input bg-background'
                          }`}
                        >
                          {isSelected && <IconCheck className="size-3" stroke={2.5} />}
                        </span>
                        <span>{opt.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </aside>

          {/* COLUMNA DERECHA: BUSCADOR + GRILLA DE CURSOS (9 cols) */}
          <div className="space-y-6 lg:col-span-9">
            {/* Barra superior de búsqueda y conteo */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="relative flex-1">
                <IconSearch
                  className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
                  stroke={1.75}
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Buscar programa por nombre, código o tema..."
                  className="h-11 w-full rounded-xl border border-input bg-card pl-10 pr-9 text-xs sm:text-sm text-foreground placeholder:text-muted-foreground transition-colors focus:border-primary focus:outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Limpiar búsqueda"
                    className="absolute top-1/2 right-2.5 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
                  >
                    <IconX className="size-4" stroke={2} />
                  </button>
                )}
              </div>

              <p className="shrink-0 text-xs sm:text-sm text-muted-foreground">
                Mostrando{' '}
                <strong className="font-semibold text-foreground">{filteredCourses.length}</strong>{' '}
                {filteredCourses.length === 1 ? 'programa' : 'programas'}
              </p>
            </div>

            {/* Grilla de resultados */}
            {isLoading ? (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
                {Array.from({ length: 6 }).map((_, idx) => (
                  <div
                    key={idx}
                    className="flex flex-col rounded-2xl border border-border/80 bg-card p-4"
                  >
                    <div className="aspect-[16/10] w-full animate-pulse rounded-xl bg-muted" />
                    <div className="space-y-3 pt-4">
                      <div className="h-5 w-28 animate-pulse rounded-full bg-muted" />
                      <div className="h-5 w-4/5 animate-pulse rounded bg-muted" />
                      <div className="h-4 w-full animate-pulse rounded bg-muted" />
                      <div className="h-9 w-full animate-pulse rounded-lg bg-muted" />
                    </div>
                  </div>
                ))}
              </div>
            ) : filteredCourses.length > 0 ? (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
                {filteredCourses.map((course) => {
                  const modulesCount = Array.isArray(course.modules) ? course.modules.length : 0;
                  const slug = (course.course_code || course.id).toLowerCase();
                  const href = `/cursos/${slug}`;
                  const coverImage = course.image_url || createCoursePlaceholder(course.title);

                  return (
                    <article
                      key={course.id}
                      className="group flex flex-col rounded-2xl border border-border/85 bg-card p-4 shadow-[0_10px_28px_-14px_rgba(6,28,19,0.08)] transition-all duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-[0_18px_36px_-14px_rgba(6,28,19,0.16)]"
                    >
                      <Link
                        href={href}
                        className="relative block aspect-[16/10] w-full overflow-hidden rounded-xl bg-muted"
                      >
                        <Image
                          src={coverImage}
                          alt={course.title}
                          fill
                          sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
                          className="object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                        <span className="absolute top-2.5 right-2.5 rounded-full bg-black/70 px-2.5 py-0.5 text-[11px] font-medium text-white backdrop-blur-xs">
                          {MODALITY_BADGE[course.modality] || 'Virtual'}
                        </span>
                      </Link>

                      <div className="flex flex-1 flex-col pt-4 px-1">
                        <div>
                          <span className="inline-block max-w-full truncate rounded-full bg-secondary px-3 py-1 text-xs font-medium text-primary">
                            {course.category?.name || 'Especialización'}
                          </span>
                        </div>

                        <h3 className="mt-3 text-base font-bold leading-snug text-foreground transition-colors group-hover:text-primary line-clamp-2">
                          <Link href={href}>{course.title}</Link>
                        </h3>

                        <p className="mt-2 text-xs leading-relaxed text-muted-foreground line-clamp-2">
                          {course.description?.trim() ||
                            'Programa especializado con enfoque práctico y certificación institucional verificable.'}
                        </p>

                        <div className="mt-4 flex items-center gap-4 text-xs text-muted-foreground">
                          <span className="inline-flex items-center gap-1.5">
                            <IconBook2 className="size-3.5 text-primary" stroke={1.75} />
                            {modulesCount > 0 ? `${modulesCount} módulos` : 'Acceso inmediato'}
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <IconCertificate className="size-3.5 text-primary" stroke={1.75} />
                            Certificación QR
                          </span>
                        </div>

                        <div className="mt-auto pt-5">
                          <div className="flex items-center justify-between gap-2 border-t border-border/80 pt-4">
                            <div className="flex items-center gap-0.5 text-amber-400">
                              {Array.from({ length: 5 }).map((_, i) => (
                                <IconStarFilled key={i} className="size-3.5" />
                              ))}
                              <span className="ml-1 text-xs font-medium text-muted-foreground">
                                (5.0)
                              </span>
                            </div>

                            <Button
                              asChild
                              variant="outline"
                              size="sm"
                              className="rounded-full border-border px-3.5 text-xs font-medium text-foreground transition-all hover:border-primary hover:bg-primary hover:text-primary-foreground"
                            >
                              <Link href={href}>Ver detalles</Link>
                            </Button>
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : (
              <div className="rounded-2xl border border-border/90 bg-card p-10 text-center">
                <h3 className="text-base sm:text-lg font-bold text-foreground">
                  No encontramos programas con esos filtros
                </h3>
                <p className="mt-1.5 text-xs sm:text-sm text-muted-foreground">
                  Prueba seleccionando otra área académica, modalidad o limpiando tu búsqueda.
                </p>
                <Button
                  type="button"
                  onClick={handleResetFilters}
                  className="mt-5 rounded-full px-6 text-xs sm:text-sm"
                >
                  Ver todos los programas
                </Button>
              </div>
            )}
          </div>
        </div>
      </ContentWidth>
    </section>
  );
}
