'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Image from 'next/image';
import { AnimatePresence, motion } from 'framer-motion';
import {
  IconAlertCircle,
  IconAward,
  IconCalendar,
  IconCertificate,
  IconCheck,
  IconCircleCheckFilled,
  IconClock,
  IconCopy,
  IconFileSearch,
  IconId,
  IconLoader2,
  IconPrinter,
  IconQrcode,
  IconRotateClockwise,
  IconSearch,
  IconShieldCheck,
  IconUser,
} from '@tabler/icons-react';
import { ContentWidth } from '@/components/ContentWidth';

interface VerifiedCertificate {
  code: string;
  studentName: string;
  dni: string;
  programTitle: string;
  programType: string;
  hours: string;
  issueDate: string;
  grade: string;
  status: 'Válido y Verificado';
}

const PLATFORM_URL = (
  process.env.NEXT_PUBLIC_PLATFORM_URL || 'https://platform.iciproperu.com'
).replace(/\/$/, '');

const steps = [
  {
    step: '01',
    title: 'Ubica tu código o DNI',
    description:
      'Encuentra el código único en la parte inferior de tu certificado digital o ingresa tu número de DNI.',
    icon: IconQrcode,
  },
  {
    step: '02',
    title: 'Consulta en línea',
    description:
      'Escribe el código exactamente como figura en el documento y presiona el botón verificar.',
    icon: IconSearch,
  },
  {
    step: '03',
    title: 'Valida la autenticidad',
    description:
      'Visualiza los datos oficiales del titular, horas lectivas, fecha de emisión y estado del registro.',
    icon: IconShieldCheck,
  },
];

export function CertificateVerifier() {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get('codigo') || searchParams.get('q') || '';
  const inputRef = useRef<HTMLInputElement>(null);

  const [query, setQuery] = useState(initialQuery);
  const [searchedTerm, setSearchedTerm] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'found' | 'not_found' | 'error'>(
    'idle',
  );
  const [errorMessage, setErrorMessage] = useState('');
  const [result, setResult] = useState<VerifiedCertificate | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);

  const performSearch = useCallback(async (rawValue: string) => {
    const cleanValue = rawValue.trim().toUpperCase();
    if (!cleanValue) return;

    setStatus('loading');
    setResult(null);
    setErrorMessage('');
    setSearchedTerm(cleanValue);

    try {
      const response = await fetch(
        `${PLATFORM_URL}/api/public/certificates/verify?q=${encodeURIComponent(cleanValue)}`,
        {
          method: 'GET',
          cache: 'no-store',
        },
      );

      const payload = await response.json();

      if (!response.ok || !payload.success) {
        setErrorMessage(payload.error || 'No se pudo completar la consulta en este momento.');
        setStatus('error');
        return;
      }

      if (payload.found && payload.data) {
        setResult(payload.data);
        setStatus('found');
      } else {
        setStatus('not_found');
      }
    } catch (error) {
      console.error('Error al verificar certificado:', error);
      setErrorMessage('Error de conexión con el servidor de verificación.');
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    if (initialQuery) {
      setQuery(initialQuery);
      performSearch(initialQuery);
    }
  }, [initialQuery, performSearch]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    performSearch(query);
  };

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const handleReset = () => {
    setQuery('');
    setSearchedTerm('');
    setResult(null);
    setErrorMessage('');
    setStatus('idle');
    inputRef.current?.focus();
  };

  return (
    <section className="w-full bg-background py-12 sm:py-16 lg:py-20">
      <ContentWidth>
        <div>
          {/* Caja principal del buscador */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="no-print rounded-2xl border border-border/90 bg-card p-6 sm:p-8 lg:p-10 shadow-[0_14px_36px_-14px_rgba(6,28,19,0.1)]"
          >
            <div className="max-w-xl">
              <h2 className="text-xl sm:text-2xl font-bold text-foreground">
                Consulta de Registro Académico
              </h2>
              <p className="mt-1.5 text-xs sm:text-sm text-muted-foreground leading-relaxed">
                Ingresa el código único de registro del certificado o el número de DNI del
                participante.
              </p>
            </div>

            <form
              onSubmit={handleSubmit}
              className="mt-6 flex flex-col sm:flex-row items-stretch sm:items-center gap-3"
            >
              <div className="relative flex-1">
                <IconCertificate
                  className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-primary"
                  stroke={1.75}
                />
                <input
                  ref={inputRef}
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Ingresa código de certificado o DNI"
                  aria-label="Código de certificado o DNI"
                  required
                  className="h-12 sm:h-13 w-full rounded-xl border border-input bg-background pl-12 pr-4 text-sm text-foreground placeholder:text-muted-foreground transition-colors focus:border-primary focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={status === 'loading'}
                className="inline-flex h-12 sm:h-13 shrink-0 items-center justify-center gap-2 rounded-xl bg-primary px-7 text-sm font-semibold text-primary-foreground shadow-sm transition-all hover:bg-primary/90 active:scale-95 disabled:opacity-75 cursor-pointer"
              >
                {status === 'loading' ? (
                  <>
                    <IconLoader2 className="size-4.5 animate-spin" stroke={2} />
                    <span>Consultando...</span>
                  </>
                ) : (
                  <>
                    <IconSearch className="size-4.5" stroke={2} />
                    <span>Verificar Ahora</span>
                  </>
                )}
              </button>
            </form>
          </motion.div>

          {/* Resultado de la verificación */}
          <AnimatePresence mode="wait">
            {status === 'found' && result && (
              <motion.div
                id="printable-certificate"
                key="found"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.4 }}
                className="mt-8 overflow-hidden rounded-2xl border border-primary/25 bg-card shadow-[0_18px_40px_-15px_rgba(6,28,19,0.14)]"
              >
                {/* Membrete institucional exclusivo al imprimir */}
                <div className="hidden print:flex items-center justify-between border-b border-gray-200 px-8 py-6">
                  <div className="flex items-center gap-3.5">
                    <Image
                      src="/logo-iciproperu.png"
                      alt="ICIPRO PERÚ"
                      width={56}
                      height={56}
                      className="object-contain"
                    />
                    <div>
                      <p className="text-base font-bold text-gray-900">ICIPRO PERÚ</p>
                      <p className="text-xs text-gray-600">
                        Instituto de Capacitación Integral Profesional – Santa Rosa de Lima
                      </p>
                      <p className="text-[11px] text-gray-500">RUC: 20610542124</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-[11px] font-semibold uppercase text-gray-500">
                      Constancia de Verificación
                    </p>
                    <p className="mt-0.5 text-sm font-bold text-gray-900 tabular-nums">
                      {result.code}
                    </p>
                  </div>
                </div>

                {/* Cabecera de verificación exitosa */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-[#072418] via-[#0e3f2b] to-[#092b1d] px-6 py-5 sm:px-8 text-white">
                  <div className="flex items-center gap-3">
                    <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-emerald-400/20 text-emerald-300">
                      <IconCircleCheckFilled className="size-6" />
                    </div>
                    <div>
                      <p className="text-sm sm:text-base font-bold text-white">
                        Certificado Auténtico Verificado
                      </p>
                      <p className="text-xs text-emerald-200/85">
                        Documento registrado en el sistema académico de ICIPRO PERÚ
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 border-t border-emerald-400/20 pt-3 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-5">
                    <div className="text-left sm:text-right">
                      <span className="block text-[10px] font-medium uppercase text-emerald-300/80">
                        Registro N°
                      </span>
                      <span className="text-sm font-bold text-white tabular-nums">
                        {result.code}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleCopyCode(result.code)}
                      title="Copiar código de registro"
                      aria-label="Copiar código de registro"
                      className="no-print flex size-8 items-center justify-center rounded-lg border border-white/15 bg-white/10 text-emerald-100 transition-colors hover:bg-white/20 hover:text-white cursor-pointer"
                    >
                      {copiedCode ? (
                        <IconCheck className="size-4 text-emerald-300" stroke={2.2} />
                      ) : (
                        <IconCopy className="size-4" stroke={1.75} />
                      )}
                    </button>
                  </div>
                </div>

                {/* Cuerpo con datos oficiales */}
                <div className="p-6 sm:p-8">
                  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                    <div className="flex items-start gap-3.5">
                      <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary">
                        <IconUser className="size-5" stroke={1.75} />
                      </div>
                      <div>
                        <p className="text-xs font-medium text-muted-foreground">
                          Titular del Certificado
                        </p>
                        <p className="mt-0.5 text-sm sm:text-base font-bold text-foreground">
                          {result.studentName}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3.5">
                      <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary">
                        <IconId className="size-5" stroke={1.75} />
                      </div>
                      <div>
                        <p className="text-xs font-medium text-muted-foreground">
                          Documento de Identidad (DNI)
                        </p>
                        <p className="mt-0.5 text-sm sm:text-base font-semibold text-foreground tabular-nums">
                          {result.dni}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3.5 sm:col-span-2">
                      <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary">
                        <IconAward className="size-5" stroke={1.75} />
                      </div>
                      <div>
                        <p className="text-xs font-medium text-muted-foreground">
                          {result.programType}
                        </p>
                        <p className="mt-0.5 text-base sm:text-lg font-bold text-foreground">
                          {result.programTitle}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3.5">
                      <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary">
                        <IconClock className="size-5" stroke={1.75} />
                      </div>
                      <div>
                        <p className="text-xs font-medium text-muted-foreground">
                          Duración Académica
                        </p>
                        <p className="mt-0.5 text-sm font-semibold text-foreground">
                          {result.hours}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3.5">
                      <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary">
                        <IconCalendar className="size-5" stroke={1.75} />
                      </div>
                      <div>
                        <p className="text-xs font-medium text-muted-foreground">
                          Fecha de Emisión
                        </p>
                        <p className="mt-0.5 text-sm font-semibold text-foreground">
                          {result.issueDate}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Pie de ficha */}
                  <div className="mt-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-border pt-5">
                    <p className="text-xs text-muted-foreground">
                      Calificación final obtenida:{' '}
                      <strong className="font-semibold text-foreground">{result.grade}</strong>
                    </p>

                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="no-print inline-flex h-10 items-center justify-center gap-2 rounded-full border border-border bg-background px-5 text-xs font-semibold text-foreground transition-colors hover:border-primary hover:bg-primary hover:text-primary-foreground cursor-pointer"
                    >
                      <IconPrinter className="size-4" stroke={1.8} />
                      <span>Imprimir constancia</span>
                    </button>
                  </div>

                  {/* Nota de validez exclusiva al imprimir */}
                  <div className="hidden print:block mt-8 border-t border-gray-200 pt-4 text-[11px] text-gray-500 leading-relaxed">
                    Constancia generada electrónicamente desde el portal oficial de verificación de{' '}
                    <strong className="text-gray-800">ICIPRO PERÚ</strong> (iciproperu.com).
                    Cualquier consulta adicional puede realizarse al correo{' '}
                    <strong className="text-gray-800">administracion@iciproperu.com</strong>.
                  </div>
                </div>
              </motion.div>
            )}

            {status === 'not_found' && (
              <motion.div
                key="not-found"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.3 }}
                className="no-print mt-8 rounded-2xl border border-border/90 bg-card p-6 sm:p-7 shadow-[0_12px_30px_-14px_rgba(6,28,19,0.08)]"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
                  <div className="flex items-start gap-4">
                    <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-amber-500/10 text-amber-700">
                      <IconFileSearch className="size-5.5" stroke={1.75} />
                    </div>

                    <div className="space-y-1">
                      <h3 className="text-sm sm:text-base font-bold text-foreground">
                        Sin resultados para <span className="text-primary">«{searchedTerm}»</span>
                      </h3>

                      <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed max-w-2xl">
                        No figura ningún certificado asociado a ese código o número de DNI. Revisa
                        que no existan espacios adicionales o consulta con secretaría académica en{' '}
                        <a
                          href="mailto:administracion@iciproperu.com"
                          className="font-semibold text-foreground underline decoration-primary/50 underline-offset-4 hover:text-primary transition-colors"
                        >
                          administracion@iciproperu.com
                        </a>
                        .
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleReset}
                    className="inline-flex h-10 shrink-0 items-center justify-center gap-2 self-start sm:self-center rounded-full border border-border bg-background px-4 text-xs font-semibold text-foreground transition-colors hover:border-primary hover:bg-secondary/60 cursor-pointer"
                  >
                    <IconRotateClockwise className="size-4 text-primary" stroke={1.8} />
                    <span>Nueva consulta</span>
                  </button>
                </div>
              </motion.div>
            )}

            {status === 'error' && (
              <motion.div
                key="error"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.3 }}
                className="no-print mt-8 rounded-2xl border border-border/90 bg-card p-6 sm:p-7 shadow-[0_12px_30px_-14px_rgba(6,28,19,0.08)]"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
                  <div className="flex items-start gap-4">
                    <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-destructive/10 text-destructive">
                      <IconAlertCircle className="size-5.5" stroke={1.75} />
                    </div>
                    <div className="space-y-1">
                      <h3 className="text-sm sm:text-base font-bold text-foreground">
                        No se pudo realizar la consulta
                      </h3>
                      <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                        {errorMessage}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => performSearch(searchedTerm)}
                    className="inline-flex h-10 shrink-0 items-center justify-center gap-2 self-start sm:self-center rounded-full border border-border bg-background px-4 text-xs font-semibold text-foreground transition-colors hover:border-primary hover:bg-secondary/60 cursor-pointer"
                  >
                    <IconRotateClockwise className="size-4 text-primary" stroke={1.8} />
                    <span>Reintentar</span>
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Guía de 3 pasos */}
          <div className="no-print mt-14 sm:mt-16">
            <h3 className="text-center text-lg sm:text-xl font-bold text-foreground mb-7">
              ¿Cómo validar un certificado?
            </h3>

            <div className="grid grid-cols-1 gap-4 sm:gap-5 md:grid-cols-3">
              {steps.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.step}
                    className="rounded-2xl border border-border/80 bg-card p-5 sm:p-6 shadow-[0_8px_24px_-12px_rgba(6,28,19,0.06)]"
                  >
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex size-11 items-center justify-center rounded-xl bg-secondary text-primary">
                        <Icon className="size-5.5" stroke={1.7} />
                      </div>
                      <span className="text-xs font-bold text-muted-foreground/70">
                        Paso {item.step}
                      </span>
                    </div>

                    <h4 className="text-sm sm:text-base font-bold text-foreground">{item.title}</h4>
                    <p className="mt-1.5 text-xs sm:text-[13px] leading-relaxed text-muted-foreground">
                      {item.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </ContentWidth>
    </section>
  );
}
