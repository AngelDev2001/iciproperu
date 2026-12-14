'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  IconArrowRight,
  IconArrowUpRight,
  IconBook2,
  IconClock,
  IconMail,
  IconMapPin,
  IconMenu2,
  IconPhone,
  IconSchool,
} from '@tabler/icons-react';
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  navigationMenuTriggerStyle,
} from '@/components/ui/navigation-menu';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { ContentWidth } from '@/components/ContentWidth';

interface ApiCourse {
  id: string;
  title: string;
  course_code: string;
  modality: 'online' | 'in_person' | 'hybrid';
  category?: {
    name: string;
  } | null;
}

interface NavCourseItem {
  id: string;
  title: string;
  category: string;
  modality: string;
  href: string;
}

const PLATFORM_URL = (
  process.env.NEXT_PUBLIC_PLATFORM_URL || 'https://platform.iciproperu.com'
).replace(/\/$/, '');

const MODALITY_LABELS: Record<ApiCourse['modality'], string> = {
  online: 'Modalidad virtual',
  in_person: 'Modalidad presencial',
  hybrid: 'Modalidad híbrida',
};

const navLinks = [
  { title: 'Inicio', href: '/' },
  { title: 'Nosotros', href: '/nosotros' },
  { title: 'Verificar Certificado', href: '/verificar-certificado' },
];

export function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [courses, setCourses] = useState<NavCourseItem[]>([]);

  useEffect(() => {
    let isMounted = true;

    async function loadNavCourses() {
      try {
        const res = await fetch(`${PLATFORM_URL}/api/public/courses`, {
          cache: 'no-store',
        });
        const json = await res.json();

        if (isMounted && res.ok && json.success && Array.isArray(json.data)) {
          const items: NavCourseItem[] = json.data.slice(0, 4).map((course: ApiCourse) => ({
            id: course.id,
            title: course.title,
            category: course.category?.name || course.course_code || 'Programa',
            modality: MODALITY_LABELS[course.modality] || 'Modalidad virtual',
            href: `/cursos/${(course.course_code || course.id).toLowerCase()}`,
          }));
          setCourses(items);
        }
      } catch (error) {
        console.error('Error al cargar cursos en el menú:', error);
      }
    }

    loadNavCourses();
    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/85">
      {/* 1. Top Bar Institucional */}
      <div className="bg-primary text-primary-foreground text-xs">
        <ContentWidth>
          <div className="container mx-auto flex h-9 sm:h-10 items-center justify-between px-4">
            <div className="flex items-center gap-4 lg:gap-6">
              <a
                href="tel:+51947979136"
                className="flex items-center gap-1.5 text-primary-foreground/95 hover:text-white transition-colors"
              >
                <IconPhone className="size-3.5 shrink-0 text-emerald-300" stroke={1.8} />
                <span>+51 947 979 136</span>
              </a>

              <div className="hidden md:flex items-center gap-1.5 text-primary-foreground/85">
                <IconMapPin className="size-3.5 shrink-0 text-emerald-300" stroke={1.8} />
                <span>Calle Tres de Mayo L2, Santa Rosa de Lima</span>
              </div>

              <div className="hidden xl:flex items-center gap-1.5 text-primary-foreground/85">
                <IconClock className="size-3.5 shrink-0 text-emerald-300" stroke={1.8} />
                <span>Lun - Dom: 7:00 AM - 12:00 PM</span>
              </div>
            </div>

            <div className="flex items-center">
              <a
                href="https://platform.iciproperu.com/"
                className="inline-flex items-center gap-1.5 font-medium text-white hover:text-emerald-200 transition-colors"
              >
                <IconSchool className="size-4 shrink-0 text-emerald-300" stroke={1.8} />
                <span>Aula Virtual</span>
              </a>
            </div>
          </div>
        </ContentWidth>
      </div>

      {/* 2. Navbar Principal */}
      <ContentWidth>
        <div className="container mx-auto flex h-18 sm:h-20 items-center justify-between gap-2 px-4">
          {/* Logo institucional */}
          <Link href="/" className="flex items-center gap-2.5 sm:gap-3 shrink-0">
            <Image
              src="/logo-iciproperu.png"
              alt="ICIPRO PERÚ - Santa Rosa de Lima"
              width={52}
              height={52}
              priority
              className="size-11 sm:size-[52px] object-contain"
            />
            <div className="flex flex-col">
              <span className="text-sm sm:text-base font-extrabold text-foreground leading-none">
                ICIPRO PERÚ
              </span>
              <span className="text-[10px] sm:text-[11px] font-medium text-muted-foreground uppercase mt-1">
                Santa Rosa de Lima
              </span>
            </div>
          </Link>

          {/* Navegación Desktop */}
          <NavigationMenu className="hidden lg:flex">
            <NavigationMenuList className="gap-1">
              <NavigationMenuItem>
                <NavigationMenuLink asChild>
                  <Link
                    href="/"
                    className={cn(
                      navigationMenuTriggerStyle(),
                      'bg-transparent hover:text-primary font-medium',
                    )}
                  >
                    Inicio
                  </Link>
                </NavigationMenuLink>
              </NavigationMenuItem>

              {/* Submenú Mega-Menu: Nuestros Cursos */}
              <NavigationMenuItem>
                <NavigationMenuTrigger className="bg-transparent hover:text-primary font-medium">
                  Nuestros Cursos
                </NavigationMenuTrigger>
                <NavigationMenuContent>
                  <div className="grid w-[720px] xl:w-[780px] grid-cols-12 overflow-hidden">
                    {/* Columna Izquierda */}
                    <div className="col-span-4 flex flex-col justify-between border-r border-border bg-muted/50 p-5 text-left">
                      <div className="space-y-2">
                        <span className="text-[11px] font-semibold uppercase text-primary">
                          Formación Continua
                        </span>
                        <h3 className="text-base font-bold text-foreground leading-snug">
                          Catálogo Académico
                        </h3>
                        <p className="text-xs leading-relaxed text-muted-foreground">
                          Programas especializados con certificación digital verificable mediante
                          código único y QR.
                        </p>
                      </div>

                      <div className="pt-6">
                        <Link
                          href="/cursos"
                          className="group inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:text-primary/80 transition-colors"
                        >
                          <span>Ver todos los cursos</span>
                          <IconArrowRight
                            className="size-3.5 transition-transform group-hover:translate-x-0.5"
                            stroke={2}
                          />
                        </Link>
                      </div>
                    </div>

                    {/* Columna Derecha: Cursos Reales */}
                    <div className="col-span-8 p-4 text-left">
                      <div className="mb-2 px-3">
                        <span className="text-[11px] font-semibold uppercase text-muted-foreground">
                          Programas Recientes
                        </span>
                      </div>

                      {courses.length > 0 ? (
                        <div className="grid grid-cols-2 gap-1.5">
                          {courses.map((course) => (
                            <NavigationMenuLink key={course.id} asChild>
                              <Link
                                href={course.href}
                                className="group flex flex-row items-start gap-3 rounded-lg p-3 text-left transition-colors hover:bg-muted/80"
                              >
                                <div className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg bg-secondary text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                                  <IconBook2 className="size-4.5" stroke={1.75} />
                                </div>

                                <div className="min-w-0 flex-1">
                                  <div className="flex items-center justify-between gap-1">
                                    <span className="truncate text-[11px] font-semibold uppercase text-primary">
                                      {course.category}
                                    </span>
                                    <IconArrowUpRight
                                      className="size-3.5 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100 group-hover:text-primary"
                                      stroke={1.75}
                                    />
                                  </div>

                                  <p className="mt-0.5 text-[13px] font-semibold leading-snug text-foreground group-hover:text-primary transition-colors line-clamp-2">
                                    {course.title}
                                  </p>

                                  <p className="mt-1.5 text-[11px] text-muted-foreground">
                                    Certificación QR · {course.modality}
                                  </p>
                                </div>
                              </Link>
                            </NavigationMenuLink>
                          ))}
                        </div>
                      ) : (
                        <div className="grid grid-cols-2 gap-2 p-2">
                          {Array.from({ length: 4 }).map((_, i) => (
                            <div key={i} className="h-20 animate-pulse rounded-lg bg-muted/70" />
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </NavigationMenuContent>
              </NavigationMenuItem>

              {navLinks.slice(1).map((item) => (
                <NavigationMenuItem key={item.title}>
                  <NavigationMenuLink asChild>
                    <Link
                      href={item.href}
                      className={cn(
                        navigationMenuTriggerStyle(),
                        'bg-transparent hover:text-primary font-medium',
                      )}
                    >
                      {item.title}
                    </Link>
                  </NavigationMenuLink>
                </NavigationMenuItem>
              ))}
            </NavigationMenuList>
          </NavigationMenu>

          {/* CTA Principal + Menú Móvil/Tablet */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <Button
              asChild
              className="rounded-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold px-4 sm:px-6 h-9 sm:h-10 text-xs sm:text-sm shadow-sm transition-all active:scale-95"
            >
              <Link href="/contacto">Contáctanos</Link>
            </Button>

            <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
              <SheetTrigger asChild>
                <Button
                  variant="outline"
                  size="icon"
                  className="lg:hidden size-9 sm:size-10 rounded-full"
                  aria-label="Abrir menú"
                >
                  <IconMenu2 className="size-5" stroke={1.75} />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="flex w-[88vw] max-w-[360px] flex-col p-0">
                <SheetHeader className="border-b border-border px-5 py-4 text-left">
                  <SheetTitle className="flex items-center gap-3">
                    <Image
                      src="/logo-iciproperu.png"
                      alt="ICIPRO PERÚ"
                      width={40}
                      height={40}
                      className="object-contain"
                    />
                    <div className="flex flex-col">
                      <span className="text-sm font-extrabold leading-none text-foreground">
                        ICIPRO PERÚ
                      </span>
                      <span className="text-[10px] font-medium text-muted-foreground uppercase mt-1">
                        Santa Rosa de Lima
                      </span>
                    </div>
                  </SheetTitle>
                </SheetHeader>

                <div className="flex-1 overflow-y-auto px-5 py-4">
                  <nav className="flex flex-col gap-1">
                    {navLinks.map((item) => (
                      <Link
                        key={item.title}
                        href={item.href}
                        onClick={() => setMobileMenuOpen(false)}
                        className="rounded-lg px-3 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-muted"
                      >
                        {item.title}
                      </Link>
                    ))}
                  </nav>

                  {/* Lista rápida de cursos reales en móvil/tablet */}
                  <div className="mt-4 border-t border-border pt-4">
                    <div className="mb-2 flex items-center justify-between px-3">
                      <span className="text-[11px] font-semibold uppercase text-muted-foreground">
                        Nuestros Cursos
                      </span>
                      <Link
                        href="/cursos"
                        onClick={() => setMobileMenuOpen(false)}
                        className="text-xs font-semibold text-primary hover:underline"
                      >
                        Ver todos
                      </Link>
                    </div>

                    <div className="flex flex-col gap-1">
                      {courses.map((course) => (
                        <Link
                          key={course.id}
                          href={course.href}
                          onClick={() => setMobileMenuOpen(false)}
                          className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-xs font-medium text-foreground transition-colors hover:bg-muted"
                        >
                          <div className="flex size-7 shrink-0 items-center justify-center rounded-md bg-secondary text-primary">
                            <IconBook2 className="size-4" stroke={1.75} />
                          </div>
                          <span className="leading-snug line-clamp-2">{course.title}</span>
                        </Link>
                      ))}
                    </div>
                  </div>

                  <div className="mt-4 space-y-2 border-t border-border pt-4 px-3 text-xs text-muted-foreground">
                    <div className="flex items-start gap-2">
                      <IconMapPin className="size-3.5 shrink-0 text-primary mt-0.5" stroke={1.75} />
                      <span>Calle Tres de Mayo L2, Santa Rosa de Lima</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <IconClock className="size-3.5 shrink-0 text-primary" stroke={1.75} />
                      <span>Lun - Dom: 7:00 AM - 12:00 PM</span>
                    </div>
                    <a
                      href="mailto:administracion@iciproperu.com"
                      className="flex items-center gap-2 hover:text-primary transition-colors"
                    >
                      <IconMail className="size-3.5 shrink-0 text-primary" stroke={1.75} />
                      <span>administracion@iciproperu.com</span>
                    </a>
                  </div>
                </div>

                <div className="border-t border-border bg-muted/30 p-5 flex flex-col gap-2.5">
                  <Button asChild variant="outline" className="w-full rounded-full gap-2">
                    <a
                      href="https://platform.iciproperu.com/"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      <IconSchool className="size-4 text-primary" stroke={1.75} />
                      Ingresar al Aula Virtual
                    </a>
                  </Button>
                  <Button asChild className="w-full rounded-full">
                    <Link href="/contacto" onClick={() => setMobileMenuOpen(false)}>
                      Contáctanos
                    </Link>
                  </Button>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </ContentWidth>
    </header>
  );
}
