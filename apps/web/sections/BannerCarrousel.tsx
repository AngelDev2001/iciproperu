'use client';

import React, { useEffect, useRef, useState } from 'react';
import { animate, motion, type PanInfo, useMotionValue } from 'framer-motion';
import Image from 'next/image';
import { IconChevronLeft, IconChevronRight } from '@tabler/icons-react';
import { ContentWidth } from '@/components/ContentWidth';

const BANNERS = [
  { id: 1, src: '/banner-1.png', alt: 'Diplomado en Gestión Pública' },
  { id: 2, src: '/banner-1.png', alt: 'Especialización 2' },
  { id: 3, src: '/banner-1.png', alt: 'Curso 3' },
];

export function BannerCarousel() {
  const [index, setIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);

  const handleNext = () => {
    setIndex((prev) => (prev === BANNERS.length - 1 ? 0 : prev + 1));
  };

  const handlePrev = () => {
    setIndex((prev) => (prev === 0 ? BANNERS.length - 1 : prev - 1));
  };

  useEffect(() => {
    const interval = setInterval(handleNext, 5000);
    return () => clearInterval(interval);
  }, [index]);

  useEffect(() => {
    if (containerRef.current) {
      const width = containerRef.current.offsetWidth;
      animate(x, -index * width, {
        type: 'spring',
        stiffness: 260,
        damping: 28,
      });
    }
  }, [index, x]);

  const onDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, { offset, velocity }: PanInfo) => {
    const width = containerRef.current?.offsetWidth || 0;
    const swipeConfidenceThreshold = 10000;
    const swipe = Math.abs(offset.x) * velocity.x;

    if (swipe < -swipeConfidenceThreshold) {
      handleNext();
    } else if (swipe > swipeConfidenceThreshold) {
      handlePrev();
    } else {
      const dragDistance = x.get();
      const newIndex = Math.round(Math.abs(dragDistance) / width);
      setIndex(Math.max(0, Math.min(newIndex, BANNERS.length - 1)));
    }
  };

  return (
    <section className="w-full bg-background pt-2 pb-8 sm:pt-4 sm:pb-10">
      <ContentWidth>
        <div className="group relative overflow-hidden rounded-2xl shadow-sm" ref={containerRef}>
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Banner anterior"
            className="absolute left-3 sm:left-4 top-1/2 -translate-y-1/2 z-30 flex size-9 items-center justify-center rounded-full bg-black/35 backdrop-blur-md border border-white/20 text-white opacity-0 group-hover:opacity-100 transition-all hover:bg-black/55 cursor-pointer"
          >
            <IconChevronLeft className="size-4.5" stroke={2} />
          </button>

          <button
            type="button"
            onClick={handleNext}
            aria-label="Siguiente banner"
            className="absolute right-3 sm:right-4 top-1/2 -translate-y-1/2 z-30 flex size-9 items-center justify-center rounded-full bg-black/35 backdrop-blur-md border border-white/20 text-white opacity-0 group-hover:opacity-100 transition-all hover:bg-black/55 cursor-pointer"
          >
            <IconChevronRight className="size-4.5" stroke={2} />
          </button>

          <motion.div
            className="flex cursor-grab active:cursor-grabbing"
            style={{ x }}
            drag="x"
            dragConstraints={containerRef}
            onDragEnd={onDragEnd}
          >
            {BANNERS.map((banner) => (
              <div
                key={banner.id}
                className="relative w-full aspect-3/1 md:aspect-4/1 lg:aspect-5/1 shrink-0 select-none"
              >
                <div className="relative w-full h-full overflow-hidden rounded-2xl">
                  <Image
                    src={banner.src}
                    alt={banner.alt}
                    fill
                    className="object-cover pointer-events-none"
                    priority
                  />
                </div>
              </div>
            ))}
          </motion.div>
        </div>
      </ContentWidth>
    </section>
  );
}
