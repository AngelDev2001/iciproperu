import React from 'react';
import { _Hero } from '@/sections/_Hero';
import { MissionVision } from '@/sections/MissionVision';

export default function About() {
  return (
    <div>
      <_Hero
        image="/about-hero.png"
        imageAlt="Sobre ICIPRO Perú"
        currentPage="Nosotros"
        title="Excelencia en Capacitación Integral Profesional"
        description="Impulsamos el desarrollo técnico y académico mediante investigación interdisciplinaria y educación virtual de alto nivel desde Santa Rosa de Lima para todo el Perú."
      />
      <MissionVision />
    </div>
  );
}
