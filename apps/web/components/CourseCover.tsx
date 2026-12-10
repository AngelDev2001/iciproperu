'use client';

import React from 'react';
import Image from 'next/image';
import { cn } from '@/lib/utils';

interface CourseCoverProps {
  imageUrl: string | null;
  title: string;
  sizes?: string;
  className?: string;
  imageClassName?: string;
  compact?: boolean;
}

export function CourseCover({
  imageUrl,
  title,
  sizes = '(max-width: 768px) 100vw, 33vw',
  className,
  imageClassName,
  compact = false,
}: CourseCoverProps) {
  if (imageUrl) {
    return (
      <div className={cn('relative aspect-[16/10] w-full overflow-hidden bg-muted', className)}>
        <Image
          src={imageUrl}
          alt={title}
          fill
          sizes={sizes}
          className={cn('object-cover', imageClassName)}
        />
      </div>
    );
  }

  return (
    <div
      className={cn(
        'relative aspect-[16/10] w-full overflow-hidden bg-[#072418] select-none',
        className,
      )}
    >
      <Image
        src="/course-img.jpeg"
        alt={title}
        fill
        sizes={sizes}
        className={cn('object-cover object-center', imageClassName)}
      />

      {/* Contenido dinámico centrado dentro del marco */}
      <div className="absolute inset-0 flex flex-col items-center justify-center px-7 py-5 text-center">
        <div
          className={cn(
            'relative shrink-0 drop-shadow-[0_4px_12px_rgba(0,0,0,0.45)]',
            compact ? 'size-11 sm:size-12' : 'size-12 sm:size-14',
          )}
        >
          <Image
            src="/logo-iciproperu.png"
            alt="ICIPRO PERÚ"
            fill
            sizes="56px"
            className="object-contain"
          />
        </div>

        <p
          className={cn(
            'mt-2.5 font-bold leading-snug text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.65)] line-clamp-3 max-w-[90%]',
            compact ? 'text-xs sm:text-sm' : 'text-sm sm:text-[15px]',
          )}
        >
          {title}
        </p>
      </div>
    </div>
  );
}
