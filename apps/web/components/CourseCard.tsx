'use client';

import React from 'react';
import Link from 'next/link';
import { IconBook2, IconCertificate, IconDeviceLaptop, IconStarFilled } from '@tabler/icons-react';
import { Button } from '@/components/ui/button';
import { CourseCover } from '@/components/CourseCover';
import { cn } from '@/lib/utils';

export interface CourseCardData {
  id: string;
  title: string;
  description: string;
  category: string;
  modality?: string;
  duration: string;
  rating?: string;
  href: string;
  imageUrl: string | null;
}

interface CourseCardProps {
  course: CourseCardData;
  variant?: 'featured' | 'catalog';
  sizes?: string;
  className?: string;
}

export function CourseCard({
  course,
  variant = 'catalog',
  sizes = '(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw',
  className,
}: CourseCardProps) {
  const rating = course.rating ?? '5.0';

  return (
    <article
      className={cn(
        'group flex flex-col rounded-2xl bg-card p-4 transition-all duration-300',
        variant === 'featured'
          ? 'shadow-[0_18px_40px_-15px_rgba(3,16,10,0.45)] hover:-translate-y-1.5 hover:shadow-[0_24px_48px_-14px_rgba(3,16,10,0.6)]'
          : 'border border-border/85 shadow-[0_10px_28px_-14px_rgba(6,28,19,0.08)] hover:-translate-y-1 hover:border-primary/30 hover:shadow-[0_18px_36px_-14px_rgba(6,28,19,0.16)]',
        className,
      )}
    >
      {/* Portada del curso */}
      <Link href={course.href} className="block overflow-hidden rounded-xl">
        <CourseCover
          imageUrl={course.imageUrl}
          title={course.title}
          compact
          sizes={sizes}
          className="rounded-xl"
          imageClassName="transition-transform duration-500 group-hover:scale-105"
        />
      </Link>

      {/* Contenido */}
      <div className="flex flex-1 flex-col pt-4 px-1">
        <div>
          <span className="inline-block max-w-full truncate rounded-full bg-secondary px-3 py-1 text-xs font-medium text-primary">
            {course.category}
          </span>
        </div>

        <h3 className="mt-3 text-base sm:text-[17px] font-bold leading-snug text-foreground transition-colors group-hover:text-primary line-clamp-2">
          <Link href={course.href}>{course.title}</Link>
        </h3>

        <p className="mt-2 text-xs sm:text-[13px] leading-relaxed text-muted-foreground line-clamp-2">
          {course.description}
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-x-3.5 gap-y-1.5 text-xs text-muted-foreground">
          {course.modality && (
            <span className="inline-flex items-center gap-1.5">
              <IconDeviceLaptop className="size-3.5 text-primary" stroke={1.75} />
              {course.modality}
            </span>
          )}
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
              aria-label={`Calificación ${rating} de 5 estrellas`}
            >
              <div className="flex items-center gap-0.5 text-amber-400">
                {Array.from({ length: 5 }).map((_, i) => (
                  <IconStarFilled key={i} className="size-4" />
                ))}
              </div>
              <span className="ml-1 text-xs font-medium text-muted-foreground">({rating})</span>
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
    </article>
  );
}
