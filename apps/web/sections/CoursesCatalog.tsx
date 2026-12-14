'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  IconAdjustmentsHorizontal,
  IconCheck,
  IconRotateClockwise,
  IconSearch,
  IconX,
} from '@tabler/icons-react';
import { Button } from '@/components/ui/button';
import { ContentWidth } from '@/components/ContentWidth';
import { CourseCard, type CourseCardData } from '@/components/CourseCard';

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

const MODALITY_LABELS: Record<ApiCourse['modality'], string> = {
  online: 'Modalidad Virtual',
  in_person: 'Modalidad Presencial',
  hybrid: 'Modalidad Híbrida',
};

const MODALITY_SHORT: Record<ApiCourse['modality'], string> = {
  online: 'Virtual',
  in_person: 'Presencial',
  hybrid: 'Híbrida',
};

function mapCourseToCard(course: ApiCourse): CourseCardData {
  const modulesCount = Array.isArray(course.modules) ? course.modules.length : 0;
  const slug = (course.course_code || course.id).toLowerCase();

  return {
    id: course.id,
    title: course.title,
    description:
      course.description?.trim() ||
      'Programa especializado con enfoque práctico y certificación institucional verificable.',
    category: course.category?.name || MODALITY_LABELS[course.modality],
    modality: MODALITY_SHORT[course.modality] || 'Virtual',
    duration: modulesCount > 0 ? `${modulesCount} módulos` : 'Acceso inmediato',
    rating: '5.0',
    href: `/cursos/${slug}`,
    imageUrl: course.image_url,
  };
}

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

  const activeCategoryObj = useMemo(
    () => categories.find((c) => c.slug === selectedArea) || null,
    [categories, selectedArea],
  );

  const hasActiveFilters =
    selectedArea !== 'all' || selectedModality !== 'all' || searchQuery.trim().length > 0;

  return (
    <section className="w-full bg-background py-10 sm:py-14">
      <ContentWidth>
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          {/* Toggle móvil */}
          <div className="flex items-center justify-between gap-3 lg:hidden">
            <Button
              type="button"
              variant="outline"
              onClick={() => setMobileFiltersOpen((prev) => !prev)}
              className="h-10 gap-2 rounded-xl border-border bg-card text-xs font-semibold"
            >
              <IconAdjustmentsHorizontal className="size-4 text-primary" stroke={1.8} />
              <span>Filtrar catálogo</span>
              {hasActiveFilters && <span className="ml-0.5 size-1.5 rounded-full bg-primary" />}
            </Button>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="text-xs font-medium text-muted-foreground hover:text-primary transition-colors cursor-pointer"
              >
                Restablecer filtros
              </button>
            )}
          </div>

          {/* PANEL DE FILTROS IZQUIERDO (3 cols) */}
          <aside
            className={`${
              mobileFiltersOpen ? 'block' : 'hidden'
            } lg:block lg:col-span-3 lg:sticky lg:top-36`}
          >
            <div className="rounded-2xl border border-border/90 bg-card shadow-[0_10px_28px_-14px_rgba(6,28,19,0.06)]">
              {/* Cabecera */}
              <div className="flex items-center justify-between border-b border-border/80 px-5 py-4">
                <h2 className="text-sm font-bold text-foreground">Filtros</h2>

                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline cursor-pointer"
                  >
                    <IconRotateClockwise className="size-3.5" stroke={1.8} />
                    <span>Limpiar todo</span>
                  </button>
                )}
              </div>

              {/* Áreas Académicas */}
              <div className="p-4">
                <h3 className="mb-2.5 px-2.5 text-xs font-semibold text-muted-foreground">
                  Áreas académicas
                </h3>

                <div className="space-y-1">
                  <button
                    type="button"
                    onClick={() => handleAreaChange('all')}
                    className={`group flex w-full items-center justify-between gap-2.5 rounded-xl px-2.5 py-2 text-left text-xs transition-colors cursor-pointer ${
                      selectedArea === 'all'
                        ? 'bg-secondary font-semibold text-primary'
                        : 'text-foreground/85 hover:bg-muted/60 hover:text-foreground'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <span
                        className={`flex size-4 shrink-0 items-center justify-center rounded-md border transition-colors ${
                          selectedArea === 'all'
                            ? 'border-primary bg-primary text-primary-foreground'
                            : 'border-input bg-background group-hover:border-primary/50'
                        }`}
                      >
                        {selectedArea === 'all' && <IconCheck className="size-3" stroke={2.5} />}
                      </span>
                      <span>Todas las áreas</span>
                    </span>

                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] tabular-nums ${
                        selectedArea === 'all'
                          ? 'bg-primary/12 text-primary font-semibold'
                          : 'bg-muted text-muted-foreground'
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
                        className={`group flex w-full items-start justify-between gap-2.5 rounded-xl px-2.5 py-2 text-left text-xs transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-secondary font-semibold text-primary'
                            : 'text-foreground/85 hover:bg-muted/60 hover:text-foreground'
                        }`}
                      >
                        <span className="flex items-start gap-2.5">
                          <span
                            className={`mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-md border transition-colors ${
                              isSelected
                                ? 'border-primary bg-primary text-primary-foreground'
                                : 'border-input bg-background group-hover:border-primary/50'
                            }`}
                          >
                            {isSelected && <IconCheck className="size-3" stroke={2.5} />}
                          </span>
                          <span className="leading-snug">{cat.name}</span>
                        </span>

                        <span
                          className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] tabular-nums ${
                            isSelected
                              ? 'bg-primary/12 text-primary font-semibold'
                              : 'bg-muted text-muted-foreground'
                          }`}
                        >
                          {cat.coursesCount}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Modalidad */}
              <div className="border-t border-border/80 p-4">
                <h3 className="mb-2.5 px-2.5 text-xs font-semibold text-muted-foreground">
                  Modalidad
                </h3>

                <div role="radiogroup" aria-label="Modalidad" className="space-y-1">
                  {MODALITY_OPTIONS.map((opt) => {
                    const isSelected = selectedModality === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        role="radio"
                        aria-checked={isSelected}
                        onClick={() => setSelectedModality(opt.value)}
                        className={`group flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-xs transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-secondary font-semibold text-primary'
                            : 'text-foreground/85 hover:bg-muted/60 hover:text-foreground'
                        }`}
                      >
                        <span
                          className={`flex size-4 shrink-0 items-center justify-center rounded-full border transition-colors ${
                            isSelected
                              ? 'border-primary bg-background'
                              : 'border-input bg-background group-hover:border-primary/50'
                          }`}
                        >
                          {isSelected && <span className="size-2 rounded-full bg-primary" />}
                        </span>
                        <span>{opt.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </aside>

          {/* COLUMNA DERECHA: BUSCADOR + CATÁLOGO (9 cols) */}
          <div className="space-y-5 lg:col-span-9">
            {/* Barra de búsqueda y conteo */}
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
                  placeholder="Buscar por nombre del programa, código o especialidad..."
                  className="h-11 w-full rounded-xl border border-border bg-card pl-10 pr-9 text-xs sm:text-sm text-foreground placeholder:text-muted-foreground transition-colors focus:border-primary focus:outline-none"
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

              <div className="shrink-0 text-xs text-muted-foreground">
                <span className="font-semibold text-foreground tabular-nums">
                  {filteredCourses.length}
                </span>{' '}
                {filteredCourses.length === 1 ? 'programa encontrado' : 'programas encontrados'}
              </div>
            </div>

            {/* Chips de filtros activos */}
            {hasActiveFilters && (
              <div className="flex flex-wrap items-center gap-2">
                {activeCategoryObj && (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-foreground">
                    <span className="text-muted-foreground">Área:</span>
                    <span className="max-w-[240px] truncate">{activeCategoryObj.name}</span>
                    <button
                      type="button"
                      onClick={() => handleAreaChange('all')}
                      className="ml-0.5 text-muted-foreground hover:text-foreground cursor-pointer"
                      aria-label="Quitar filtro de área"
                    >
                      <IconX className="size-3.5" />
                    </button>
                  </span>
                )}

                {selectedModality !== 'all' && (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-foreground">
                    <span className="text-muted-foreground">Modalidad:</span>
                    <span>{MODALITY_SHORT[selectedModality]}</span>
                    <button
                      type="button"
                      onClick={() => setSelectedModality('all')}
                      className="ml-0.5 text-muted-foreground hover:text-foreground cursor-pointer"
                      aria-label="Quitar filtro de modalidad"
                    >
                      <IconX className="size-3.5" />
                    </button>
                  </span>
                )}
              </div>
            )}

            {/* Grilla con CourseCard */}
            {isLoading ? (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
                {Array.from({ length: 6 }).map((_, idx) => (
                  <div
                    key={idx}
                    className="flex flex-col rounded-2xl border border-border/80 bg-card p-4"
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
            ) : filteredCourses.length > 0 ? (
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
                {filteredCourses.map((course) => (
                  <CourseCard
                    key={course.id}
                    course={mapCourseToCard(course)}
                    variant="catalog"
                    sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
                  />
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border border-border/90 bg-card p-10 text-center">
                <h3 className="text-base font-bold text-foreground">
                  No encontramos programas con esos criterios
                </h3>
                <p className="mt-1.5 text-xs sm:text-sm text-muted-foreground">
                  Ajusta el área académica, la modalidad o limpia tu búsqueda para ver toda la
                  oferta disponible.
                </p>
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleResetFilters}
                  className="mt-5 rounded-full px-6 text-xs font-semibold"
                >
                  Restablecer filtros
                </Button>
              </div>
            )}
          </div>
        </div>
      </ContentWidth>
    </section>
  );
}
