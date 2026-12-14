'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { IconArrowRight, IconBook2, IconCertificate, IconStarFilled } from '@tabler/icons-react';
import { Button } from '@/components/ui/button';
import { ContentWidth } from '@/components/ContentWidth';
import { CourseCover } from '@/components/CourseCover';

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
  modules?: { title: string; order?: number }[];
}

export interface CourseItem {
  id: string;
  title: string;
  description: string;
  category: string;
  duration: string;
  rating: string;
  href: string;
  imageUrl: string | null;
}

const PLATFORM_URL = (
  process.env.NEXT_PUBLIC_PLATFORM_URL || 'https://platform.iciproperu.com'
).replace(/\/$/, '');

const MODALITY_LABELS: Record<ApiCourse['modality'], string> = {
  online: 'Modalidad Virtual',
  in_person: 'Modalidad Presencial',
  hybrid: 'Modalidad Híbrida',
};

function mapApiCourseToItem(course: ApiCourse): CourseItem {
  const modulesCount = Array.isArray(course.modules) ? course.modules.length : 0;
  const slug = (course.course_code || course.id).toLowerCase();

  return {
    id: course.id,
    title: course.title,
    description:
      course.description?.trim() ||
      'Programa especializado con enfoque práctico y certificación institucional verificable.',
    category: course.category?.name || MODALITY_LABELS[course.modality],
    duration: modulesCount > 0 ? `${modulesCount} módulos` : 'Acceso inmediato',
    rating: '5.0',
    href: `/cursos/${slug}`,
    imageUrl: course.image_url,
  };
}

export function FeaturedCourses() {
  const [courses, setCourses] = useState<CourseItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    async function loadFeaturedCourses() {
      try {
        const res = await fetch(`${PLATFORM_URL}/api/public/courses`, {
          cache: 'no-store',
        });
        const json = await res.json();

        if (isMounted && res.ok && json.success && Array.isArray(json.data)) {
          const topThree = json.data.slice(0, 3).map((item: ApiCourse) => mapApiCourseToItem(item));
          setCourses(topThree);
        }
      } catch (error) {
        console.error('Error al cargar cursos destacados:', error);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    loadFeaturedCourses();
    return () => {
      isMounted = false;
    };
  }, []);

  if (!isLoading && courses.length === 0) {
    return null;
  }

  return (
    <section className="relative overflow-hidden bg-linear-to-br from-[#072418] via-[#0e3f2b] to-[#092b1d] pt-18 pb-18 sm:pt-22 sm:pb-22 lg:pt-24 lg:pb-24">
      {/* Onda suave superior */}
      <div className="pointer-events-none absolute inset-x-0 top-0 overflow-hidden leading-none">
        <svg
          viewBox="0 0 1440 48"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="h-6 w-full sm:h-9 lg:h-11"
          preserveAspectRatio="none"
        >
          <path
            d="M0 0H1440V18C1160 44 860 6 520 24C260 37 100 28 0 18V0Z"
            className="fill-background"
          />
        </svg>
      </div>

      {/* Luces ambientales sutiles */}
      <div className="pointer-events-none absolute inset-0 select-none overflow-hidden">
        <div className="absolute -top-32 -left-24 h-[420px] w-[420px] rounded-full bg-emerald-400/12 blur-[110px]" />
        <div className="absolute -bottom-32 -right-24 h-[420px] w-[420px] rounded-full bg-teal-300/12 blur-[110px]" />
      </div>

      <ContentWidth className="relative z-10">
        <div className="mb-10 sm:mb-12 text-center">
          <h2 className="text-2xl font-bold text-white sm:text-3xl lg:text-4xl">
            Nuestros Cursos Destacados
          </h2>
        </div>

        {/* Grilla de 3 Cards */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-7">
          {isLoading
            ? Array.from({ length: 3 }).map((_, idx) => (
                <div
                  key={idx}
                  className="flex flex-col rounded-2xl bg-card p-4 shadow-[0_18px_40px_-15px_rgba(3,16,10,0.45)]"
                >
                  <div className="aspect-[16/10] w-full animate-pulse rounded-xl bg-muted" />
                  <div className="space-y-3 pt-4 px-1">
                    <div className="h-6 w-28 animate-pulse rounded-full bg-muted" />
                    <div className="h-5 w-4/5 animate-pulse rounded bg-muted" />
                    <div className="h-4 w-full animate-pulse rounded bg-muted" />
                    <div className="mt-4 h-9 w-full animate-pulse rounded-lg bg-muted" />
                  </div>
                </div>
              ))
            : courses.map((course, index) => (
                <motion.article
                  key={course.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.45, delay: index * 0.08 }}
                  className="group flex flex-col rounded-2xl bg-card p-4 shadow-[0_18px_40px_-15px_rgba(3,16,10,0.45)] transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_24px_48px_-14px_rgba(3,16,10,0.6)]"
                >
                  {/* Portada del curso */}
                  <Link href={course.href} className="block overflow-hidden rounded-xl">
                    <CourseCover
                      imageUrl={course.imageUrl}
                      title={course.title}
                      compact
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                      className="rounded-xl"
                      imageClassName="transition-transform duration-500 group-hover:scale-105"
                    />
                  </Link>

                  {/* Contenido */}
                  <div className="flex flex-1 flex-col pt-4 px-1">
                    <div>
                      <span className="inline-block rounded-full bg-secondary px-3 py-1 text-xs font-medium text-primary">
                        {course.category}
                      </span>
                    </div>

                    <h3 className="mt-3 text-base sm:text-[17px] font-bold leading-snug text-foreground transition-colors group-hover:text-primary line-clamp-2">
                      <Link href={course.href}>{course.title}</Link>
                    </h3>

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

        {/* Botón inferior hacia el catálogo completo */}
        <div className="mt-10 sm:mt-12 flex justify-center">
          <Link
            href="/cursos"
            className="group/btn inline-flex h-11 sm:h-12 items-center justify-center gap-2 rounded-full bg-white px-7 text-xs sm:text-sm font-semibold text-[#072418] shadow-[0_12px_28px_-8px_rgba(3,16,10,0.45)] transition-all duration-200 hover:bg-emerald-100 active:scale-95"
          >
            <span>Ver todos los cursos</span>
            <IconArrowRight
              className="size-4 transition-transform duration-200 group-hover/btn:translate-x-1"
              stroke={2}
            />
          </Link>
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
  );
}
