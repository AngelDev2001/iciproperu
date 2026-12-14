'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  IconArrowRight,
  IconBook2,
  IconBriefcase,
  IconCertificate,
  IconCircleCheckFilled,
  IconDeviceLaptop,
  IconFingerprint,
  IconHeartHandshake,
  IconLanguage,
  IconPackage,
  IconScale,
  IconShieldCheck,
  IconStethoscope,
} from '@tabler/icons-react';
import { ContentWidth } from '@/components/ContentWidth';

interface ApiCategory {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  coursesCount: number;
}

interface AcademicAreaItem {
  id: string;
  title: string;
  coursesCount: string;
  href: string;
  icon: React.ComponentType<{ className?: string; stroke?: number }>;
}

const PLATFORM_URL = (
  process.env.NEXT_PUBLIC_PLATFORM_URL || 'https://platform.iciproperu.com'
).replace(/\/$/, '');

function getCategoryIcon(name: string) {
  const normalized = name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

  if (
    normalized.includes('criminal') ||
    normalized.includes('perit') ||
    normalized.includes('forense')
  ) {
    return IconFingerprint;
  }
  if (
    normalized.includes('informat') ||
    normalized.includes('comput') ||
    normalized.includes('ofimat') ||
    normalized.includes('tecnolog')
  ) {
    return IconDeviceLaptop;
  }
  if (
    normalized.includes('seguridad') ||
    normalized.includes('inteligencia') ||
    normalized.includes('gerencia')
  ) {
    return IconShieldCheck;
  }
  if (
    normalized.includes('psicolog') ||
    normalized.includes('violencia') ||
    normalized.includes('familia')
  ) {
    return IconHeartHandshake;
  }
  if (
    normalized.includes('juridic') ||
    normalized.includes('derecho') ||
    normalized.includes('legal')
  ) {
    return IconScale;
  }
  if (
    normalized.includes('administra') ||
    normalized.includes('gestion') ||
    normalized.includes('contab')
  ) {
    return IconBriefcase;
  }
  if (normalized.includes('idioma') || normalized.includes('ingles')) {
    return IconLanguage;
  }
  if (
    normalized.includes('bioseguridad') ||
    normalized.includes('salud') ||
    normalized.includes('medic')
  ) {
    return IconStethoscope;
  }
  if (normalized.includes('logist') || normalized.includes('operacion')) {
    return IconPackage;
  }
  return IconBook2;
}

const FALLBACK_AREAS: AcademicAreaItem[] = [
  {
    id: 'criminalistica',
    title: 'Criminalísticos, Auditorías, Peritos, Peritajes e Investigación Criminal',
    coursesCount: 'Programas activos',
    href: '/cursos',
    icon: IconFingerprint,
  },
  {
    id: 'informatica',
    title: 'Informáticos, Computación, Ofimática y Tecnologías',
    coursesCount: 'Programas activos',
    href: '/cursos',
    icon: IconDeviceLaptop,
  },
  {
    id: 'seguridad',
    title: 'Seguridad, Inteligencia, Planes, Gerencia, Jefatura y Supervisión',
    coursesCount: 'Programas activos',
    href: '/cursos',
    icon: IconShieldCheck,
  },
  {
    id: 'juridico',
    title: 'Jurídico y Derecho',
    coursesCount: 'Programas activos',
    href: '/cursos',
    icon: IconScale,
  },
  {
    id: 'administracion',
    title: 'Administración y Gestión Pública',
    coursesCount: 'Programas activos',
    href: '/cursos',
    icon: IconBriefcase,
  },
];

const highlights = [
  'Certificación con QR',
  'Docentes Especialistas',
  'Acceso 24/7 al Aula Virtual',
];

function AreaCard({ area }: { area: AcademicAreaItem }) {
  const Icon = area.icon;
  return (
    <Link
      href={area.href}
      title={area.title}
      className="group flex h-full min-h-[168px] sm:min-h-[180px] flex-col items-center justify-between rounded-2xl border border-border/80 bg-card px-3.5 py-4.5 sm:px-4 sm:py-5 text-center shadow-[0_10px_28px_-10px_rgba(6,28,19,0.14)] transition-all duration-300 hover:-translate-y-1.5 hover:border-primary/30 hover:shadow-[0_16px_34px_-10px_rgba(6,28,19,0.22)]"
    >
      <div className="flex flex-col items-center">
        <div className="mb-3 flex size-11 sm:size-12 shrink-0 items-center justify-center rounded-2xl bg-secondary text-primary transition-colors duration-300 group-hover:bg-primary group-hover:text-primary-foreground">
          <Icon className="size-5.5 sm:size-6" stroke={1.6} />
        </div>

        <h2 className="text-xs sm:text-[13px] font-semibold leading-snug text-foreground transition-colors group-hover:text-primary line-clamp-3">
          {area.title}
        </h2>
      </div>

      <span className="mt-2.5 text-[11px] sm:text-xs font-normal text-muted-foreground">
        {area.coursesCount}
      </span>
    </Link>
  );
}

export function Hero() {
  const router = useRouter();
  const [certificateCode, setCertificateCode] = useState('');
  const [areas, setAreas] = useState<AcademicAreaItem[]>(FALLBACK_AREAS);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isResetting, setIsResetting] = useState(false);

  useEffect(() => {
    let isMounted = true;

    async function loadCategories() {
      try {
        const res = await fetch(`${PLATFORM_URL}/api/public/categories`, {
          cache: 'no-store',
        });
        const json = await res.json();

        if (
          isMounted &&
          res.ok &&
          json.success &&
          Array.isArray(json.data) &&
          json.data.length > 0
        ) {
          const mapped: AcademicAreaItem[] = json.data.map((cat: ApiCategory) => ({
            id: cat.id,
            title: cat.name,
            coursesCount: cat.coursesCount === 1 ? '1 Programa' : `${cat.coursesCount} Programas`,
            href: `/cursos?area=${encodeURIComponent(cat.slug)}`,
            icon: getCategoryIcon(cat.name),
          }));

          setAreas(mapped);
          setActiveIndex(0);
        }
      } catch (error) {
        console.error('Error al cargar áreas académicas:', error);
      }
    }

    loadCategories();
    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (areas.length <= 1) return;

    const timer = setInterval(() => {
      setIsResetting(false);
      setActiveIndex((prev) => prev + 1);
    }, 3000);

    return () => clearInterval(timer);
  }, [areas.length]);

  const handleCarouselComplete = () => {
    if (activeIndex >= areas.length) {
      setIsResetting(true);
      setActiveIndex(0);
    }
  };

  const handleVerifySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const query = certificateCode.trim();
    if (!query) {
      router.push('/verificar-certificado');
      return;
    }
    router.push(`/verificar-certificado?codigo=${encodeURIComponent(query)}`);
  };

  const loopedAreas = areas.length > 1 ? [...areas, ...areas] : areas;

  return (
    <section className="relative w-full bg-background pb-12 lg:pb-16">
      <div className="relative overflow-hidden bg-gradient-to-br from-[#061c13] via-[#0d3b28] to-[#08291c] pt-12 pb-32 sm:pt-16 sm:pb-40 lg:pt-20 lg:pb-48">
        <div className="pointer-events-none absolute inset-0 select-none">
          <div className="absolute inset-0 bg-[radial-gradient(#34d399_1px,transparent_1px)] [background-size:28px_28px] opacity-[0.06]" />
          <div className="absolute -top-24 left-1/2 h-[380px] w-[640px] -translate-x-1/2 rounded-full bg-emerald-400/20 blur-[120px]" />
          <div className="absolute bottom-8 left-[12%] h-72 w-72 rounded-full bg-teal-400/15 blur-[100px]" />
          <div className="absolute top-16 right-[10%] h-72 w-72 rounded-full bg-amber-300/10 blur-[110px]" />
        </div>

        <ContentWidth className="relative z-10">
          <div className="relative mx-auto max-w-6xl">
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

      {/* Carrusel de Áreas Académicas */}
      <div className="relative z-20 -mt-20 sm:-mt-24 lg:-mt-32">
        <div className="mx-auto max-w-6xl overflow-hidden px-4 lg:px-0 py-3">
          <motion.div
            className="flex [--step:206px] sm:[--step:232px] lg:[--step:234.4px]"
            animate={{ x: `calc(-${activeIndex} * var(--step))` }}
            transition={isResetting ? { duration: 0 } : { duration: 0.55, ease: [0.25, 1, 0.5, 1] }}
            onAnimationComplete={handleCarouselComplete}
          >
            {loopedAreas.map((area, idx) => (
              <div
                key={`${area.id}-${idx}`}
                className="w-[192px] sm:w-[216px] lg:w-[214.4px] shrink-0 mr-3.5 sm:mr-4 lg:mr-5"
              >
                <AreaCard area={area} />
              </div>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
