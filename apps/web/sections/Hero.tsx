'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  IconArrowRight,
  IconBriefcase,
  IconBuildingBank,
  IconCertificate,
  IconCircleCheckFilled,
  IconCpu,
  IconDeviceLaptop,
  IconShieldCheck,
  IconSparkles,
} from '@tabler/icons-react';
import { ContentWidth } from '@/components/ContentWidth';

const academicAreas = [
  {
    title: 'Estrategia de Negocios',
    coursesCount: '12 Programas',
    href: '/cursos?area=negocios',
    icon: IconBriefcase,
  },
  {
    title: 'Liderazgo Tecnológico',
    coursesCount: '10 Programas',
    href: '/cursos?area=tecnologia',
    icon: IconCpu,
  },
  {
    title: 'Innovación Digital',
    coursesCount: '8 Programas',
    href: '/cursos?area=innovacion',
    icon: IconSparkles,
  },
  {
    title: 'Gestión Pública',
    coursesCount: '15 Programas',
    href: '/cursos?area=gestion-publica',
    icon: IconBuildingBank,
  },
  {
    title: 'Seguridad y Salud',
    coursesCount: '9 Programas',
    href: '/cursos?area=sst',
    icon: IconShieldCheck,
  },
  {
    title: 'Ofimática y Datos',
    coursesCount: '11 Programas',
    href: '/cursos?area=ofimatica',
    icon: IconDeviceLaptop,
  },
];

const highlights = [
  'Certificación con QR',
  'Docentes Especialistas',
  'Acceso 24/7 al Aula Virtual',
];

function AreaCard({ area }: { area: (typeof academicAreas)[number] }) {
  const Icon = area.icon;
  return (
    <Link
      href={area.href}
      className="group flex h-full flex-col items-center justify-center rounded-2xl border border-border/80 bg-card px-4 py-5 sm:py-6 text-center shadow-[0_10px_28px_-10px_rgba(6,28,19,0.14)] transition-all duration-300 hover:-translate-y-1.5 hover:border-primary/30 hover:shadow-[0_16px_34px_-10px_rgba(6,28,19,0.22)]"
    >
      <div className="mb-3 flex size-12 sm:size-13 items-center justify-center rounded-2xl bg-secondary text-primary transition-colors duration-300 group-hover:bg-primary group-hover:text-primary-foreground">
        <Icon className="size-6" stroke={1.6} />
      </div>

      <h2 className="text-[13px] sm:text-sm font-semibold leading-snug text-foreground group-hover:text-primary transition-colors">
        {area.title}
      </h2>

      <span className="mt-1 text-xs font-normal text-muted-foreground">{area.coursesCount}</span>
    </Link>
  );
}

export function Hero() {
  const router = useRouter();
  const [certificateCode, setCertificateCode] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const [isResetting, setIsResetting] = useState(false);

  // Avance automático card por card hacia la izquierda en móvil/tablet
  useEffect(() => {
    const timer = setInterval(() => {
      setIsResetting(false);
      setActiveIndex((prev) => prev + 1);
    }, 3000);

    return () => clearInterval(timer);
  }, []);

  const handleCarouselComplete = () => {
    if (activeIndex >= academicAreas.length) {
      setIsResetting(true);
      setActiveIndex(0);
    }
  };

  const handleVerifySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const query = certificateCode.trim();
    if (!query) {
      router.push('/certificados');
      return;
    }
    router.push(`/certificados?codigo=${encodeURIComponent(query)}`);
  };

  // Duplicamos la lista para permitir el bucle continuo al llegar al final
  const loopedAreas = [...academicAreas, ...academicAreas];

  return (
    <section className="relative w-full bg-background pb-12 lg:pb-16">
      {/* Contenedor Principal con Degradado Oscuro Vivo */}
      <div className="relative overflow-hidden bg-gradient-to-br from-[#061c13] via-[#0d3b28] to-[#08291c] pt-12 pb-32 sm:pt-16 sm:pb-40 lg:pt-20 lg:pb-48">
        {/* Textura sutil + Iluminación ambiental para dar vida al fondo oscuro */}
        <div className="pointer-events-none absolute inset-0 select-none">
          <div className="absolute inset-0 bg-[radial-gradient(#34d399_1px,transparent_1px)] [background-size:28px_28px] opacity-[0.06]" />
          <div className="absolute -top-24 left-1/2 h-[380px] w-[640px] -translate-x-1/2 rounded-full bg-emerald-400/20 blur-[120px]" />
          <div className="absolute bottom-8 left-[12%] h-72 w-72 rounded-full bg-teal-400/15 blur-[100px]" />
          <div className="absolute top-16 right-[10%] h-72 w-72 rounded-full bg-amber-300/10 blur-[110px]" />
        </div>

        {/* Estudiantes laterales (Desktop) - Posicionados más arriba */}
        <ContentWidth className="relative z-10">
          <div className="relative mx-auto max-w-6xl">
            {/* Estudiante Izquierda */}
            <motion.div
              initial={{ opacity: 0, x: -35 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.7, delay: 0.25 }}
              className="pointer-events-none absolute -bottom-24 -left-12 hidden xl:block h-[510px] w-[350px] select-none"
            >
              <Image
                src="/estudiante-mujer.png"
                alt="Estudiante ICIPRO Perú"
                fill
                priority
                className="object-contain object-bottom drop-shadow-[0_20px_35px_rgba(0,0,0,0.4)]"
              />
            </motion.div>

            {/* Estudiante Derecha */}
            <motion.div
              initial={{ opacity: 0, x: 35 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.7, delay: 0.25 }}
              className="pointer-events-none absolute -bottom-24 -right-12 hidden xl:block h-[510px] w-[350px] select-none"
            >
              <Image
                src="/estudiante-hombre.png"
                alt="Estudiante ICIPRO Perú"
                fill
                priority
                className="object-contain object-bottom drop-shadow-[0_20px_35px_rgba(0,0,0,0.4)]"
              />
            </motion.div>

            {/* Contenido Central */}
            <div className="relative z-20 mx-auto flex max-w-2xl flex-col items-center text-center px-3 sm:px-2">
              <motion.span
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45 }}
                className="mb-3.5 text-xs sm:text-sm font-medium uppercase text-emerald-300"
              >
                Transforma tu Futuro en ICIPRO
              </motion.span>

              <motion.h1
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.1 }}
                className="text-3xl font-bold leading-[1.18] text-white sm:text-5xl lg:text-[52px]"
              >
                Impulsando a la próxima generación de{' '}
                <span className="text-emerald-300">líderes de la industria</span>
              </motion.h1>

              {/* 3 Pilares con check */}
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
                className="mt-5 sm:mt-6 flex flex-wrap items-center justify-center gap-x-5 sm:gap-x-6 gap-y-2 text-xs sm:text-sm font-normal text-white/90"
              >
                {highlights.map((item) => (
                  <div key={item} className="flex items-center gap-1.5">
                    <IconCircleCheckFilled className="size-4 sm:size-4.5 shrink-0 text-emerald-400" />
                    <span>{item}</span>
                  </div>
                ))}
              </motion.div>

              {/* Píldora Blanca: Verificador Rápido (compacta en móvil y desktop) */}
              <motion.form
                onSubmit={handleVerifySubmit}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.3 }}
                className="mt-7 sm:mt-8 flex w-full max-w-xl flex-row items-center gap-1.5 sm:gap-2 rounded-full bg-white p-1.5 sm:p-2 shadow-[0_20px_50px_rgba(4,18,12,0.38)]"
              >
                <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-2.5 pl-3 sm:pl-3.5 pr-1">
                  <IconCertificate
                    className="size-4.5 sm:size-5 shrink-0 text-primary"
                    stroke={1.75}
                  />
                  <input
                    type="text"
                    value={certificateCode}
                    onChange={(e) => setCertificateCode(e.target.value)}
                    placeholder="Código o DNI del certificado..."
                    aria-label="Código de certificado o DNI"
                    className="w-full min-w-0 bg-transparent text-xs sm:text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  className="inline-flex h-9.5 sm:h-11 shrink-0 items-center justify-center gap-1.5 rounded-full bg-primary px-4 sm:px-6 text-xs sm:text-sm font-medium text-primary-foreground transition-all hover:bg-primary/90 active:scale-95 cursor-pointer"
                >
                  <span>Verificar</span>
                  <IconArrowRight className="size-3.5 sm:size-4" stroke={1.8} />
                </button>
              </motion.form>

              {/* Enlace secundario debajo de la píldora */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5, delay: 0.4 }}
                className="mt-4 sm:mt-5 flex flex-wrap items-center justify-center gap-1.5 text-xs sm:text-sm font-normal text-white/85"
              >
                <span>¿Buscas iniciar una especialización?</span>
                <Link
                  href="/cursos"
                  className="inline-flex items-center gap-1 font-medium text-emerald-300 underline-offset-4 hover:underline"
                >
                  Explora nuestros programas disponibles
                  <IconArrowRight className="size-3.5" stroke={1.8} />
                </Link>
              </motion.div>
            </div>
          </div>
        </ContentWidth>

        {/* Curva blanca inferior */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 overflow-hidden leading-none">
          <svg
            viewBox="0 0 1440 90"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="h-10 w-full sm:h-14 lg:h-20"
            preserveAspectRatio="none"
          >
            <path d="M0 90H1440V32C1180 86 260 86 0 32V90Z" className="fill-background" />
          </svg>
        </div>
      </div>

      {/* Tarjetas de Áreas Académicas */}
      <div className="relative z-20 -mt-20 sm:-mt-24 lg:-mt-32">
        {/* Vista Móvil y Tablet (< lg): Carrusel Card por Card sin degradado lateral */}
        <div className="lg:hidden overflow-hidden px-4 py-3">
          <motion.div
            className="flex [--step:182px] sm:[--step:212px]"
            animate={{ x: `calc(-${activeIndex} * var(--step))` }}
            transition={isResetting ? { duration: 0 } : { duration: 0.55, ease: [0.25, 1, 0.5, 1] }}
            onAnimationComplete={handleCarouselComplete}
          >
            {loopedAreas.map((area, idx) => (
              <div
                key={`${area.title}-${idx}`}
                className="w-[168px] sm:w-[196px] shrink-0 mr-3.5 sm:mr-4"
              >
                <AreaCard area={area} />
              </div>
            ))}
          </motion.div>
        </div>

        {/* Vista Desktop (lg+): Grilla fija de 6 columnas */}
        <ContentWidth className="hidden lg:block">
          <div className="mx-auto grid max-w-6xl grid-cols-6 gap-5">
            {academicAreas.map((area, index) => (
              <motion.div
                key={area.title}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.2 + index * 0.05 }}
              >
                <AreaCard area={area} />
              </motion.div>
            ))}
          </div>
        </ContentWidth>
      </div>
    </section>
  );
}
