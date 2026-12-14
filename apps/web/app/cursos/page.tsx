import React, { Suspense } from 'react';
import { _Hero } from '@/sections/_Hero';
import { CoursesCatalog } from '@/sections/CoursesCatalog';

export default function CoursesPage() {
  return (
    <div>
      <_Hero
        image="/about-hero.png"
        imageAlt="Catálogo de Cursos ICIPRO PERÚ"
        currentPage="Nuestros Cursos"
        title="Programas de Especialización"
        description="Explora nuestra oferta académica diseñada para potenciar tu perfil profesional con certificación verificable."
      />
      <Suspense
        fallback={
          <div className="py-20 text-center text-sm text-muted-foreground">
            Cargando catálogo académico...
          </div>
        }
      >
        <CoursesCatalog />
      </Suspense>
    </div>
  );
}
