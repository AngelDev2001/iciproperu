'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  IconArrowUp,
  IconAward,
  IconBook,
  IconBrandFacebook,
  IconBrandInstagram,
  IconCheck,
  IconClock,
  IconCopy,
  IconMail,
  IconMapPin,
  IconMessageDots,
  IconPhone,
} from '@tabler/icons-react';
import { ContentWidth } from '@/components/ContentWidth';

const interestLinks = [
  {
    name: 'Verificador de Certificados',
    href: '/verificar-certificado',
    icon: IconAward,
  },
  {
    name: 'Correo Electrónico Institucional',
    href: 'mailto:administracion@iciproperu.com',
    icon: IconMail,
  },
  {
    name: 'Contáctanos',
    href: '/contacto',
    icon: IconMessageDots,
  },
  {
    name: 'Libro de Reclamaciones',
    href: '/libro-reclamaciones',
    icon: IconBook,
  },
];

const bankAccounts = [
  {
    id: 'bn',
    bank: 'Banco de la Nación',
    account: '04-010-540386',
    cci: '018-000-004010540386-05',
  },
  {
    id: 'bcp',
    bank: 'Banco de Crédito del Perú',
    account: '285-76514325-0-62',
    cci: '002-28517651432506256',
  },
];

export function Footer() {
  const currentYear = new Date().getFullYear();
  const [copiedValue, setCopiedValue] = useState<string | null>(null);

  const handleCopy = (value: string) => {
    navigator.clipboard.writeText(value);
    setCopiedValue(value);
    setTimeout(() => setCopiedValue(null), 2000);
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-gradient-to-b from-[#072217] to-[#04150e] text-emerald-50 border-t border-emerald-400/15">
      <ContentWidth className="pt-14 pb-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12 lg:gap-8 pb-12">
          {/* Columna 1: Marca, Redes y RNP/OSCE */}
          <div className="flex flex-col items-start space-y-5 lg:col-span-3">
            <Link href="/" className="inline-flex items-center gap-3">
              <Image
                src="/logo-iciproperu.png"
                alt="ICIPRO PERÚ"
                width={68}
                height={68}
                className="object-contain"
              />
              <div className="flex flex-col">
                <span className="text-base font-bold text-white leading-tight">ICIPRO PERÚ</span>
                <span className="text-xs font-medium text-emerald-300 uppercase mt-0.5">
                  Santa Rosa de Lima
                </span>
              </div>
            </Link>

            <div>
              <p className="text-xs font-semibold uppercase text-emerald-200/80 mb-2.5">
                Síguenos en:
              </p>
              <div className="flex items-center gap-2.5">
                <Link
                  href="#"
                  aria-label="Facebook ICIPRO"
                  className="flex size-9 items-center justify-center rounded-full border border-emerald-400/25 bg-white/5 text-white transition-colors hover:border-emerald-400 hover:bg-emerald-400 hover:text-emerald-950"
                >
                  <IconBrandFacebook className="size-4.5" stroke={1.75} />
                </Link>
                <Link
                  href="#"
                  aria-label="Instagram ICIPRO"
                  className="flex size-9 items-center justify-center rounded-full border border-emerald-400/25 bg-white/5 text-white transition-colors hover:border-emerald-400 hover:bg-emerald-400 hover:text-emerald-950"
                >
                  <IconBrandInstagram className="size-4.5" stroke={1.75} />
                </Link>
              </div>
            </div>

            {/* Acreditación RNP / OSCE */}
            <div className="pt-1">
              <Image
                src="/rnp-osce.png"
                alt="Registro Nacional de Proveedores - OSCE"
                width={175}
                height={46}
                className="rounded object-contain"
              />
            </div>
          </div>

          {/* Columna 2: Información Institucional */}
          <div className="lg:col-span-3">
            <h3 className="text-sm font-bold uppercase text-white">Información</h3>
            <div className="mt-2 mb-4 h-0.5 w-8 rounded-full bg-emerald-400" />

            <div className="space-y-2.5 text-xs leading-relaxed text-emerald-100/85">
              <div>
                <p className="font-semibold text-white">
                  Instituto de Capacitación Integral Profesional
                </p>
                <p className="font-semibold text-emerald-300">Santa Rosa de Lima</p>
              </div>

              <p>
                <span className="font-semibold text-white">RUC:</span> 20610542124
              </p>

              <p className="flex items-start gap-2">
                <IconMapPin className="size-4 shrink-0 text-emerald-400 mt-0.5" stroke={1.75} />
                <span>Calle Tres de Mayo L2 Santiago</span>
              </p>

              <a
                href="tel:+51947979136"
                className="flex items-center gap-2 hover:text-white transition-colors"
              >
                <IconPhone className="size-4 shrink-0 text-emerald-400" stroke={1.75} />
                <span>Tel. / Cel: 947 979 136</span>
              </a>

              <a
                href="mailto:administracion@iciproperu.com"
                className="flex items-center gap-2 hover:text-white transition-colors break-all"
              >
                <IconMail className="size-4 shrink-0 text-emerald-400" stroke={1.75} />
                <span>administracion@iciproperu.com</span>
              </a>

              <div className="pt-2 border-t border-emerald-400/15">
                <p className="flex items-center gap-2 font-semibold text-white">
                  <IconClock className="size-4 shrink-0 text-emerald-400" stroke={1.75} />
                  <span>Horario de Atención</span>
                </p>
                <p className="pl-6 text-emerald-200/90">Lunes a Domingo de 07:00 a 24:00 hrs.</p>
              </div>
            </div>
          </div>

          {/* Columna 3: Enlaces de Interés */}
          <div className="lg:col-span-3">
            <h3 className="text-sm font-bold uppercase text-white">Enlaces de Interés</h3>
            <div className="mt-2 mb-4 h-0.5 w-8 rounded-full bg-emerald-400" />

            <ul className="divide-y divide-dashed divide-emerald-400/20">
              {interestLinks.map((link) => {
                const Icon = link.icon;
                return (
                  <li key={link.name} className="py-2.5 first:pt-0 last:pb-0">
                    <Link
                      href={link.href}
                      className="group inline-flex items-center gap-2.5 text-xs sm:text-[13px] text-emerald-100/85 hover:text-white transition-colors"
                    >
                      <Icon
                        className="size-4 shrink-0 text-emerald-400 transition-transform group-hover:scale-105"
                        stroke={1.75}
                      />
                      <span>{link.name}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Columna 4: Métodos de Pago (limpio, sin cards ni monospace) */}
          <div className="lg:col-span-3">
            <h3 className="text-sm font-bold uppercase text-white">Métodos de Pago</h3>
            <div className="mt-2 mb-4 h-0.5 w-8 rounded-full bg-emerald-400" />

            <div className="divide-y divide-emerald-400/15">
              {bankAccounts.map((item) => (
                <div key={item.id} className="py-3 first:pt-0">
                  <p className="text-xs font-bold uppercase text-emerald-300">{item.bank}</p>

                  <div className="mt-1.5 space-y-1 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-emerald-100/75">Cta. Soles:</span>
                      <button
                        type="button"
                        onClick={() => handleCopy(item.account)}
                        title="Copiar número de cuenta"
                        className="inline-flex items-center gap-1.5 font-medium text-white tabular-nums hover:text-emerald-300 transition-colors cursor-pointer"
                      >
                        <span>{item.account}</span>
                        {copiedValue === item.account ? (
                          <IconCheck className="size-3.5 text-emerald-400" stroke={2} />
                        ) : (
                          <IconCopy className="size-3.5 text-emerald-100/50" stroke={1.75} />
                        )}
                      </button>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <span className="text-emerald-100/75">CCI:</span>
                      <button
                        type="button"
                        onClick={() => handleCopy(item.cci)}
                        title="Copiar CCI"
                        className="inline-flex items-center gap-1.5 font-medium text-white tabular-nums hover:text-emerald-300 transition-colors cursor-pointer"
                      >
                        <span>{item.cci}</span>
                        {copiedValue === item.cci ? (
                          <IconCheck className="size-3.5 text-emerald-400" stroke={2} />
                        ) : (
                          <IconCopy className="size-3.5 text-emerald-100/50" stroke={1.75} />
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <p className="mt-3 pt-3 border-t border-emerald-400/15 text-[11px] leading-relaxed text-emerald-100/80">
              * El voucher debe ser enviado al correo:{' '}
              <a
                href="mailto:administracion@iciproperu.com"
                className="font-semibold text-white hover:text-emerald-300 transition-colors"
              >
                administracion@iciproperu.com
              </a>
            </p>
          </div>
        </div>

        {/* Barra Inferior: Copyright + Crédito Killa Digital + Botón Subir */}
        <div className="flex flex-col items-center justify-between gap-4 border-t border-emerald-400/15 pt-6 sm:flex-row">
          <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-4 text-center sm:text-left text-xs text-emerald-100/70">
            <p>&copy; 2023 - {currentYear} Instituto ICIPRO. Todos los derechos reservados.</p>
            <span className="hidden sm:inline text-emerald-400/30">|</span>
            <p>
              Desarrollado por{' '}
              <a
                href="https://killa.digital"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-emerald-300 hover:text-white transition-colors"
              >
                Killa Digital
              </a>
            </p>
          </div>

          <button
            type="button"
            onClick={scrollToTop}
            aria-label="Volver arriba"
            className="inline-flex size-9 items-center justify-center rounded-lg bg-emerald-400 text-emerald-950 transition-colors hover:bg-emerald-300 active:scale-95 cursor-pointer"
          >
            <IconArrowUp className="size-4.5" stroke={2.2} />
          </button>
        </div>
      </ContentWidth>
    </footer>
  );
}
