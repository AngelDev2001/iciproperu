'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { animate, motion, type PanInfo, useMotionValue } from 'framer-motion';
import Image from 'next/image';
import { IconChevronLeft, IconChevronRight } from '@tabler/icons-react';
import { ContentWidth } from '@/components/ContentWidth';
import { cn } from '@/lib/utils';

const BANNERS = [
  { id: 1, src: '/banner.png', alt: 'Matricúlate en más de 50 cursos cortos - ICIPRO' },
  { id: 2, src: '/banner-2.png', alt: 'Diplomados y Especializaciones - ICIPRO' },
  { id: 3, src: '/banner-3.png', alt: 'Certificación Profesional con QR - ICIPRO' },
];

export function BannerCarousel() {
  const [index, setIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);

  const handleNext = useCallback(() => {
    setIndex((prev) => (prev === BANNERS.length - 1 ? 0 : prev + 1));
  }, []);

  const handlePrev = useCallback(() => {
    setIndex((prev) => (prev === 0 ? BANNERS.length - 1 : prev - 1));
  }, []);

  // Sincroniza la posición exacta al cambiar de slide o redimensionar la ventana
  const syncPosition = useCallback(
    (instant = false) => {
      if (!containerRef.current) return;
      const width = containerRef.current.offsetWidth;
      const targetX = -index * width;

      if (instant) {
        x.set(targetX);
      } else {
        animate(x, targetX, {
          type: 'spring',
          stiffness: 280,
          damping: 30,
        });
      }
    },
    [index, x],
  );

  useEffect(() => {
    syncPosition(false);
  }, [syncPosition]);

  useEffect(() => {
    const node = containerRef.current;
    if (!node) return;

    const observer = new ResizeObserver(() => {
      syncPosition(true);
    });
    observer.observe(node);

    return () => observer.disconnect();
  }, [syncPosition]);

  // Avance automático con pausa al interactuar
  useEffect(() => {
    if (isPaused) return;
    const interval = setInterval(handleNext, 5000);
    return () => clearInterval(interval);
  }, [isPaused, handleNext]);

  const onDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, { offset, velocity }: PanInfo) => {
    const width = containerRef.current?.offsetWidth || 1;
    const swipeThreshold = 8000;
    const swipe = offset.x * velocity.x;

    if (swipe < -swipeThreshold || offset.x < -width * 0.2) {
      handleNext();
    } else if (swipe > swipeThreshold || offset.x > width * 0.2) {
      handlePrev();
    } else {
      syncPosition(false);
    }
  };

  return (
    <section
      className="w-full bg-background pt-2 pb-6 sm:pt-4 sm:pb-8"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <ContentWidth>
        <div
          ref={containerRef}
          className="group relative overflow-hidden rounded-2xl border border-border/60 bg-muted shadow-[0_12px_30px_-12px_rgba(6,28,19,0.12)]"
        >
          {/* Flecha Izquierda */}
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Banner anterior"
            className="absolute left-2.5 sm:left-4 top-1/2 -translate-y-1/2 z-30 flex size-8 sm:size-10 items-center justify-center rounded-full border border-border/80 bg-white/90 text-foreground shadow-md backdrop-blur-sm transition-all duration-200 hover:scale-105 hover:border-primary hover:bg-primary hover:text-primary-foreground active:scale-95 sm:opacity-0 sm:group-hover:opacity-100 cursor-pointer"
          >
            <IconChevronLeft className="size-4.5 sm:size-5" stroke={2} />
          </button>

          {/* Flecha Derecha */}
          <button
            type="button"
            onClick={handleNext}
            aria-label="Siguiente banner"
            className="absolute right-2.5 sm:right-4 top-1/2 -translate-y-1/2 z-30 flex size-8 sm:size-10 items-center justify-center rounded-full border border-border/80 bg-white/90 text-foreground shadow-md backdrop-blur-sm transition-all duration-200 hover:scale-105 hover:border-primary hover:bg-primary hover:text-primary-foreground active:scale-95 sm:opacity-0 sm:group-hover:opacity-100 cursor-pointer"
          >
            <IconChevronRight className="size-4.5 sm:size-5" stroke={2} />
          </button>

          {/* Pista de Banners (altura más delgada y panorámica) */}
          <motion.div
            className="flex cursor-grab active:cursor-grabbing"
            style={{ x }}
            drag="x"
            dragConstraints={{
              left: -(BANNERS.length - 1) * (containerRef.current?.offsetWidth || 0),
              right: 0,
            }}
            onDragEnd={onDragEnd}
          >
            {BANNERS.map((banner, idx) => (
              <div
                key={banner.id}
                className="relative w-full aspect-[2.8/1] sm:aspect-[3.6/1] lg:aspect-[4.2/1] shrink-0 select-none overflow-hidden"
              >
                <Image
                  src={banner.src}
                  alt={banner.alt}
                  fill
                  sizes="(max-width: 768px) 100vw, (max-width: 1280px) 92vw, 1200px"
                  className="object-cover object-center pointer-events-none"
                  priority={idx === 0}
                />
              </div>
            ))}
          </motion.div>

          {/* Guías / Indicadores inferiores */}
          <div
            className="absolute bottom-2.5 sm:bottom-3.5 left-1/2 -translate-x-1/2 z-30 flex items-center gap-1.5 rounded-full bg-black/30 px-2.5 py-1.5 backdrop-blur-md"
            role="tablist"
            aria-label="Seleccionar banner"
          >
            {BANNERS.map((banner, idx) => {
              const isActive = index === idx;
              return (
                <button
                  key={banner.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-label={`Ir al banner ${idx + 1}`}
                  onClick={() => setIndex(idx)}
                  className={cn(
                    'h-1.5 rounded-full transition-all duration-300 cursor-pointer',
                    isActive ? 'w-6 bg-emerald-300' : 'w-1.5 bg-white/60 hover:bg-white',
                  )}
                />
              );
            })}
          </div>
        </div>
      </ContentWidth>
    </section>
  );
}
