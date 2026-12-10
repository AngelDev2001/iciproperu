'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { IconCompass, IconDeviceLaptop, IconGlobe, IconTelescope } from '@tabler/icons-react';
import { ContentWidth } from '@/components/ContentWidth';

const institutionalGoals = [
  {
    title: 'Fortalecimiento de la Educación Online',
    description:
      'Optimizar el aprendizaje a distancia mediante metodologías digitales innovadoras para profesionales y público general que buscan especialización técnica.',
    icon: IconDeviceLaptop,
  },
  {
    title: 'Cooperación e Investigación Institucional',
    description:
      'Impulsar alianzas de investigación y desarrollo académico con instituciones públicas y privadas a nivel nacional e internacional.',
    icon: IconGlobe,
  },
];

export function MissionVision() {
  return (
    <section className="w-full bg-background py-14 sm:py-18 lg:py-22">
      <ContentWidth className="space-y-14 sm:space-y-18">
        {/* Bloque 1: Presentación Institucional y Metas */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10 items-start">
          {/* Quiénes Somos */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45 }}
            className="lg:col-span-6 space-y-4"
          >
            <span className="text-xs sm:text-sm font-semibold uppercase text-primary">
              Bienvenidos a ICIPRO Perú
            </span>
            <h2 className="text-2xl font-bold leading-snug text-foreground sm:text-3xl lg:text-4xl">
              Formación técnico - académica impulsada por la investigación
            </h2>
            <p className="text-sm sm:text-base leading-relaxed text-muted-foreground">
              El{' '}
              <strong className="font-semibold text-foreground">
                Instituto de Capacitación Integral Profesional - Santa Rosa de Lima (ICIPRO)
              </strong>{' '}
              es una institución privada peruana dedicada a brindar capacitación técnico-académica
              de calidad en modalidad virtual.
            </p>
            <p className="text-sm sm:text-base leading-relaxed text-muted-foreground">
              Nuestro modelo educativo se sustenta en la investigación y el desarrollo científico
              interdisciplinario y transdisciplinario aplicado a las Ciencias de la Educación,
              conectando el aprendizaje con las exigencias reales del entorno profesional.
            </p>
          </motion.div>

          {/* Nuestras Metas */}
          <div className="lg:col-span-6 flex flex-col gap-4">
            <div className="mb-1">
              <h3 className="text-sm font-bold uppercase text-foreground">
                Nuestras Metas Institucionales
              </h3>
            </div>

            {institutionalGoals.map((goal, index) => {
              const Icon = goal.icon;
              return (
                <motion.div
                  key={goal.title}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.4, delay: index * 0.1 }}
                  className="group flex flex-row items-start gap-4 rounded-2xl border border-border/90 bg-card p-5 sm:p-6 shadow-[0_8px_24px_-12px_rgba(6,28,19,0.08)] transition-all duration-300 hover:border-primary/40 hover:bg-secondary/35"
                >
                  <div className="flex size-11 sm:size-12 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary transition-colors duration-300 group-hover:bg-primary group-hover:text-primary-foreground">
                    <Icon className="size-6" stroke={1.7} />
                  </div>

                  <div className="space-y-1.5">
                    <h4 className="text-base sm:text-lg font-bold text-foreground group-hover:text-primary transition-colors">
                      {goal.title}
                    </h4>
                    <p className="text-xs sm:text-sm leading-relaxed text-muted-foreground">
                      {goal.description}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Bloque 2: Misión y Visión */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:gap-8">
          {/* Tarjeta Misión */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45 }}
            className="group flex flex-col justify-between rounded-2xl border border-border/90 bg-card p-7 sm:p-9 lg:p-10 shadow-[0_12px_32px_-12px_rgba(6,28,19,0.1)] transition-all duration-300 hover:-translate-y-1 hover:border-primary/35 hover:shadow-[0_18px_38px_-12px_rgba(6,28,19,0.16)]"
          >
            <div>
              <div className="mb-6 flex size-13 items-center justify-center rounded-2xl bg-secondary text-primary transition-colors duration-300 group-hover:bg-primary group-hover:text-primary-foreground">
                <IconCompass className="size-7" stroke={1.65} />
              </div>

              <h2 className="text-2xl sm:text-3xl font-bold text-foreground mb-4">
                Nuestra Misión
              </h2>

              <p className="text-sm sm:text-base leading-relaxed text-muted-foreground">
                Desarrollar procesos de investigación en el campo tecnológico y la educación
                integral que articulen la docencia con la acción social, generando conocimiento
                pertinente que contribuya a mejorar la calidad de vida y promover la equidad social
                a nivel nacional e internacional.
              </p>
            </div>
          </motion.div>

          {/* Tarjeta Visión */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45, delay: 0.1 }}
            className="group relative flex flex-col justify-between overflow-hidden rounded-2xl bg-gradient-to-br from-[#072418] via-[#0e3f2b] to-[#092b1d] p-7 sm:p-9 lg:p-10 text-white shadow-[0_18px_40px_-15px_rgba(3,16,10,0.32)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_24px_48px_-14px_rgba(3,16,10,0.45)]"
          >
            <div className="pointer-events-none absolute -right-16 -bottom-16 h-56 w-56 rounded-full bg-emerald-400/15 blur-3xl transition-all duration-500 group-hover:scale-125 group-hover:bg-emerald-400/25" />

            <div className="relative z-10">
              <div className="mb-6 flex size-13 items-center justify-center rounded-2xl border border-emerald-400/20 bg-white/10 text-emerald-300 transition-transform duration-300 group-hover:scale-105">
                <IconTelescope className="size-7" stroke={1.65} />
              </div>

              <h2 className="text-2xl sm:text-3xl font-bold text-white mb-4">Nuestra Visión</h2>

              <p className="text-sm sm:text-base leading-relaxed text-emerald-100/85">
                Consolidarnos como un referente técnico-académico de incidencia nacional e
                internacional en el campo tecnológico y la educación integral, impulsando la
                investigación multi, inter y transdisciplinaria para el intercambio de conocimientos
                entre especialistas, comunidades de aprendizaje, instituciones homologadas y redes
                académicas virtuales.
              </p>
            </div>
          </motion.div>
        </div>
      </ContentWidth>
    </section>
  );
}
