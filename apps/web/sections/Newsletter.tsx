'use client';

import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { IconArrowRight, IconCheck, IconLoader2, IconMail } from '@tabler/icons-react';
import { ContentWidth } from '@/components/ContentWidth';

export function Newsletter() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success'>('idle');

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;

    setStatus('loading');
    setTimeout(() => {
      setStatus('success');
      setEmail('');
    }, 1200);
  };

  return (
    <section className="relative w-full overflow-hidden border-t border-border/70 bg-secondary/65 py-12 sm:py-14 lg:py-16">
      {/* Líneas orgánicas sutiles de fondo estilo referencia */}
      <svg
        viewBox="0 0 1440 220"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="pointer-events-none absolute inset-0 h-full w-full select-none opacity-45"
        preserveAspectRatio="none"
      >
        <path
          d="M-80 180C120 60 320 210 540 110C760 10 980 190 1220 90C1340 40 1440 80 1520 120"
          stroke="currentColor"
          strokeWidth="1.5"
          className="text-primary/15"
        />
      </svg>

      <ContentWidth className="relative z-10">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-7 lg:flex-row lg:gap-12">
          {/* Texto Izquierda */}
          <div className="max-w-lg text-center lg:text-left">
            <h2 className="text-xl font-bold leading-snug text-foreground sm:text-2xl lg:text-[26px]">
              Mantente al día con nuestros nuevos programas y convocatorias
            </h2>
            <p className="mt-2 text-xs sm:text-sm text-muted-foreground leading-relaxed">
              Recibe información sobre cursos, diplomados y actualizaciones académicas de ICIPRO
              PERÚ.
            </p>
          </div>

          {/* Píldora Blanca de Suscripción (misma línea visual que el Hero) */}
          <div className="w-full max-w-lg">
            <form
              onSubmit={handleSubscribe}
              className="flex w-full flex-row items-center gap-1.5 sm:gap-2 rounded-full border border-border/80 bg-white p-1.5 sm:p-2 shadow-[0_12px_30px_-10px_rgba(6,28,19,0.1)]"
            >
              <div className="flex min-w-0 flex-1 items-center gap-2.5 pl-3 sm:pl-4 pr-1">
                <IconMail className="size-4.5 sm:size-5 shrink-0 text-primary" stroke={1.75} />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Ingresa tu correo electrónico..."
                  aria-label="Correo electrónico"
                  required
                  disabled={status !== 'idle'}
                  className="w-full min-w-0 bg-transparent text-xs sm:text-sm text-foreground placeholder:text-muted-foreground focus:outline-none disabled:opacity-60"
                />
              </div>

              <button
                type="submit"
                disabled={status !== 'idle'}
                className="inline-flex h-9.5 sm:h-11 shrink-0 items-center justify-center gap-1.5 rounded-full bg-primary px-4 sm:px-6 text-xs sm:text-sm font-medium text-primary-foreground transition-all hover:bg-primary/90 active:scale-95 disabled:opacity-80 cursor-pointer"
              >
                <AnimatePresence mode="wait">
                  {status === 'idle' && (
                    <motion.span
                      key="idle"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="inline-flex items-center gap-1.5"
                    >
                      <span>Suscribirme</span>
                      <IconArrowRight className="size-3.5 sm:size-4" stroke={1.8} />
                    </motion.span>
                  )}

                  {status === 'loading' && (
                    <motion.span
                      key="loading"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="inline-flex items-center gap-1.5"
                    >
                      <IconLoader2 className="size-4 animate-spin" stroke={2} />
                      <span className="hidden sm:inline">Enviando</span>
                    </motion.span>
                  )}

                  {status === 'success' && (
                    <motion.span
                      key="success"
                      initial={{ scale: 0.85, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      className="inline-flex items-center gap-1.5 text-emerald-200"
                    >
                      <IconCheck className="size-4" stroke={2.2} />
                      <span>Suscrito</span>
                    </motion.span>
                  )}
                </AnimatePresence>
              </button>
            </form>

            <p className="mt-2.5 px-3 text-center text-[11px] text-muted-foreground lg:text-left">
              Respetamos tu privacidad. Puedes cancelar tu suscripción en cualquier momento.
            </p>
          </div>
        </div>
      </ContentWidth>
    </section>
  );
}
