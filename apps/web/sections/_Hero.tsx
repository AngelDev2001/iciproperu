'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { IconChevronRight } from '@tabler/icons-react';
import { ContentWidth } from '@/components/ContentWidth';

interface SubpageHeroProps {
  image: string;
  imageAlt: string;
  title: string;
  description: string;
  currentPage?: string;
}

export function _Hero({ image, imageAlt, title, description, currentPage }: SubpageHeroProps) {
  return (
    <section className="relative w-full overflow-hidden bg-linear-to-br from-[#061c13] via-[#0d3b28] to-[#08291c] pt-14 pb-22 sm:pt-18 sm:pb-26 lg:pt-22 lg:pb-30">
      {/* Imagen de fondo con superposición verde bosque */}
      <div className="pointer-events-none absolute inset-0 z-0 select-none">
        <Image
          src={image}
          alt={imageAlt || title}
          fill
          priority
          className="object-cover object-center opacity-25"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#061c13]/95 via-[#0b3322]/85 to-[#08291c]/70" />
        <div className="absolute -top-24 right-1/4 h-72 w-96 rounded-full bg-emerald-400/15 blur-[110px]" />
      </div>

      <ContentWidth className="relative z-10 w-full text-left">
        <div className="max-w-3xl">
          {/* Ruta de navegación (Breadcrumb) */}
          {currentPage && (
            <motion.nav
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              aria-label="Breadcrumb"
              className="mb-4 inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-emerald-300/90"
            >
              <Link href="/" className="hover:text-white transition-colors">
                Inicio
              </Link>
              <IconChevronRight className="size-3.5 text-emerald-400/70" stroke={2} />
              <span className="text-white">{currentPage}</span>
            </motion.nav>
          )}

          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-3xl font-bold leading-tight text-white sm:text-5xl lg:text-[50px]"
          >
            {title}
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.12 }}
            className="mt-4 sm:mt-5 max-w-2xl text-sm sm:text-base lg:text-lg leading-relaxed text-emerald-100/85"
          >
            {description}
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
  );
}
