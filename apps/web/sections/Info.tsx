'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  IconArrowRight,
  IconArrowUpRight,
  IconAward,
  IconHeartHandshake,
  IconMessageDots,
  IconPresentation,
} from '@tabler/icons-react';
import { ContentWidth } from '@/components/ContentWidth';

const pillars = [
  {
    title: 'Confianza',
    description:
      'Respaldo institucional con certificaciones verificables mediante código único y validación QR en tiempo real.',
    icon: IconHeartHandshake,
  },
  {
    title: 'Facultad Experta',
    description:
      'Aprende con especialistas en ejercicio profesional que combinan experiencia práctica y rigor académico.',
    icon: IconPresentation,
  },
  {
    title: 'Programas de Calidad',
    description:
      'Planes de estudio actualizados según las exigencias del sector público y privado.',
    icon: IconAward,
  },
];

export function Info() {
  return (
    <section className="w-full bg-background py-14 sm:py-18 lg:py-20">
      <ContentWidth>
        {/* Título alineado con FeaturedCourses */}
        <div className="mb-10 sm:mb-12 text-center">
          <h2 className="text-2xl font-bold text-foreground sm:text-3xl lg:text-4xl">
            ¿Por qué elegir ICIPRO PERÚ?
          </h2>
        </div>

        {/* Grilla responsiva: 1 col en móvil/tablet, 12 cols en desktop */}
        <div className="grid grid-cols-1 gap-5 sm:gap-6 lg:grid-cols-12">
          {/* Columna Izquierda: Tarjeta Principal (Soporte Dedicado) */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45 }}
            className="group relative flex flex-col justify-between overflow-hidden rounded-2xl bg-gradient-to-br from-[#072418] via-[#0e3f2b] to-[#092b1d] p-6 sm:p-8 text-white shadow-[0_18px_40px_-15px_rgba(3,16,10,0.32)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_24px_48px_-14px_rgba(3,16,10,0.45)] lg:col-span-5"
          >
            {/* Luz ambiental dinámica en hover */}
            <div className="pointer-events-none absolute -right-16 -bottom-16 h-60 w-60 rounded-full bg-emerald-400/15 blur-3xl transition-all duration-500 group-hover:scale-125 group-hover:bg-emerald-400/25" />

            <div className="relative z-10">
              <div className="flex size-12 items-center justify-center rounded-xl border border-emerald-400/20 bg-white/10 text-emerald-300 transition-transform duration-300 group-hover:scale-105">
                <IconMessageDots className="size-6" stroke={1.75} />
              </div>

              <h3 className="mt-5 sm:mt-6 text-xl sm:text-2xl font-bold leading-snug text-white">
                Soporte Dedicado y Acompañamiento Continuo
              </h3>

              <p className="mt-3 text-xs sm:text-sm leading-relaxed text-emerald-100/85">
                Brindamos asistencia estudiantil personalizada y asesoramiento académico durante
                todo tu proceso de formación y certificación.
              </p>

              <div className="mt-5 sm:mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2.5 border-t border-emerald-400/15 pt-5 text-xs sm:text-[13px] text-emerald-100/90">
                <div className="flex items-center gap-2.5">
                  <span className="size-1.5 rounded-full bg-emerald-400 shrink-0" />
                  <span>Atención directa de lunes a domingo</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <span className="size-1.5 rounded-full bg-emerald-400 shrink-0" />
                  <span>Acceso inmediato a materiales y clases grabadas</span>
                </div>
              </div>
            </div>

            <div className="relative z-10 mt-7 sm:mt-8">
              <Link
                href="/contacto"
                className="group/btn inline-flex h-10 sm:h-11 items-center justify-center gap-2 rounded-full bg-white px-6 text-xs sm:text-sm font-semibold text-[#072418] shadow-sm transition-all duration-200 hover:bg-emerald-100 active:scale-95"
              >
                <span>Hablar con un asesor</span>
                <IconArrowRight
                  className="size-4 transition-transform duration-200 group-hover/btn:translate-x-1"
                  stroke={2}
                />
              </Link>
            </div>
          </motion.div>

          {/* Columna Derecha: 3 Pilares Institucionales */}
          <div className="flex flex-col justify-between gap-4 sm:gap-5 lg:col-span-7">
            {pillars.map((pillar, index) => {
              const Icon = pillar.icon;
              return (
                <motion.div
                  key={pillar.title}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.4, delay: 0.08 * (index + 1) }}
                  className="group relative flex flex-row items-start gap-4 sm:gap-5 rounded-2xl border border-border/90 bg-card p-5 sm:p-6 shadow-[0_8px_24px_-12px_rgba(6,28,19,0.08)] transition-all duration-300 hover:translate-x-1.5 hover:border-primary/40 hover:bg-secondary/35 hover:shadow-[0_16px_32px_-12px_rgba(6,28,19,0.16)]"
                >
                  {/* Barra lateral sutil que aparece en hover */}
                  <span className="absolute left-0 top-1/2 h-0 w-1 -translate-y-1/2 rounded-r-full bg-primary transition-all duration-300 group-hover:h-12" />

                  <div className="flex size-11 sm:size-12 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary transition-all duration-300 group-hover:scale-105 group-hover:bg-primary group-hover:text-primary-foreground">
                    <Icon className="size-5.5 sm:size-6" stroke={1.7} />
                  </div>

                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-base sm:text-lg font-bold text-foreground transition-colors group-hover:text-primary">
                        {pillar.title}
                      </h3>
                      <IconArrowUpRight
                        className="size-4 shrink-0 text-primary opacity-0 -translate-x-1 translate-y-1 transition-all duration-300 group-hover:opacity-100 group-hover:translate-x-0 group-hover:translate-y-0"
                        stroke={1.8}
                      />
                    </div>

                    <p className="text-xs sm:text-sm leading-relaxed text-muted-foreground">
                      {pillar.description}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </ContentWidth>
    </section>
  );
}
