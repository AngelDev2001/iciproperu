'use client';

import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { IconBrandWhatsapp, IconSend, IconX } from '@tabler/icons-react';

const WHATSAPP_NUMBER = '51947979136';

const BUBBLE_MESSAGES = [
  {
    title: '¿Tienes alguna consulta?',
    subtitle: 'Escríbenos por WhatsApp',
  },
  {
    title: '¿Buscas un curso o diplomado?',
    subtitle: 'Te orientamos en tu inscripción',
  },
  {
    title: '¿Dudas sobre tu certificado?',
    subtitle: 'Atención directa por chat',
  },
];

const QUICK_REPLIES = [
  {
    label: 'Info de cursos o diplomados',
    text: 'Hola ICIPRO PERÚ, quisiera información sobre sus cursos y diplomados.',
  },
  {
    label: '¿Cómo me inscribo?',
    text: 'Hola ICIPRO PERÚ, quisiera saber cuáles son los pasos para inscribirme.',
  },
  {
    label: 'Consulta sobre certificado',
    text: 'Hola ICIPRO PERÚ, tengo una consulta sobre mi certificado.',
  },
];

export function WhatsAppButton() {
  const [isOpen, setIsOpen] = useState(false);
  const [showBubble, setShowBubble] = useState(false);
  const [bubbleDismissed, setBubbleDismissed] = useState(false);
  const [bubbleIndex, setBubbleIndex] = useState(0);
  const [message, setMessage] = useState('');
  const [currentTime, setCurrentTime] = useState('');

  useEffect(() => {
    setCurrentTime(
      new Date().toLocaleTimeString('es-PE', {
        hour: '2-digit',
        minute: '2-digit',
      }),
    );

    const timer = setTimeout(() => {
      if (!isOpen && !bubbleDismissed) {
        setShowBubble(true);
      }
    }, 2200);

    return () => clearTimeout(timer);
  }, [isOpen, bubbleDismissed]);

  // Rotación periódica de los mensajes del globo
  useEffect(() => {
    if (!showBubble || isOpen) return;

    const interval = setInterval(() => {
      setBubbleIndex((prev) => (prev + 1) % BUBBLE_MESSAGES.length);
    }, 4500);

    return () => clearInterval(interval);
  }, [showBubble, isOpen]);

  const openWhatsApp = (text: string) => {
    const cleanText = text.trim();
    if (!cleanText) return;
    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(cleanText)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const handleToggle = () => {
    setIsOpen((prev) => {
      const next = !prev;
      if (next) setShowBubble(false);
      return next;
    });
  };

  const handleDismissBubble = (e: React.MouseEvent) => {
    e.stopPropagation();
    setShowBubble(false);
    setBubbleDismissed(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    openWhatsApp(message || 'Hola ICIPRO PERÚ, tengo una consulta.');
    setMessage('');
    setIsOpen(false);
  };

  const activeBubble = BUBBLE_MESSAGES[bubbleIndex];

  return (
    <div className="no-print fixed bottom-5 right-5 z-40 flex flex-col items-end">
      {/* Ventana de chat */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 14, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.96 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="mb-3.5 w-[calc(100vw-2.5rem)] max-w-[335px] overflow-hidden rounded-2xl border border-border bg-card shadow-[0_18px_40px_-12px_rgba(6,28,19,0.25)]"
          >
            {/* Cabecera */}
            <div className="flex items-center justify-between bg-[#092b1d] px-4 py-3 text-white">
              <div className="flex items-center gap-2.5">
                <div className="relative flex size-9.5 shrink-0 items-center justify-center rounded-full bg-[#25D366] text-white">
                  <IconBrandWhatsapp className="size-5.5" stroke={2} />
                  <span className="absolute right-0 bottom-0 size-2.5 rounded-full border-2 border-[#092b1d] bg-emerald-400" />
                </div>
                <div>
                  <p className="text-[13px] font-semibold leading-tight">ICIPRO PERÚ</p>
                  <p className="mt-0.5 text-[11px] text-emerald-200/80">Secretaría Académica</p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Cerrar ventana"
                className="flex size-7.5 items-center justify-center rounded-full text-white/75 transition-colors hover:bg-white/10 hover:text-white cursor-pointer"
              >
                <IconX className="size-4" stroke={2} />
              </button>
            </div>

            {/* Zona de conversación */}
            <div className="bg-[#f3f5f4] p-4 space-y-3">
              {/* Globo recibido */}
              <div className="relative max-w-[88%] rounded-2xl rounded-tl-xs bg-white px-3.5 py-2.5 text-xs sm:text-[13px] leading-relaxed text-foreground shadow-xs">
                <p>
                  ¡Hola! 👋 Si tienes alguna consulta sobre nuestros cursos o certificados,
                  escríbenos por aquí.
                </p>
                {currentTime && (
                  <span className="mt-1 block text-right text-[10px] text-muted-foreground">
                    {currentTime}
                  </span>
                )}
              </div>

              {/* Sugerencias tipo respuesta rápida */}
              <div className="flex flex-col items-end gap-1.5 pt-1">
                {QUICK_REPLIES.map((item) => (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => openWhatsApp(item.text)}
                    className="rounded-2xl rounded-br-xs border border-[#25D366]/35 bg-[#e7fce8] px-3.5 py-2 text-right text-xs font-medium text-[#0b3826] transition-colors hover:bg-[#d7f7d9] cursor-pointer"
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Input de mensaje */}
            <form
              onSubmit={handleSubmit}
              className="flex items-center gap-2 border-t border-border bg-white p-2.5"
            >
              <input
                type="text"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Escribe tu consulta..."
                aria-label="Escribe tu consulta"
                className="h-9.5 flex-1 rounded-full bg-muted/60 px-3.5 text-xs text-foreground placeholder:text-muted-foreground focus:bg-muted/90 focus:outline-none"
              />
              <button
                type="submit"
                aria-label="Enviar por WhatsApp"
                className="flex size-9.5 shrink-0 items-center justify-center rounded-full bg-[#25D366] text-white transition-transform hover:bg-[#20bd5a] active:scale-95 cursor-pointer"
              >
                <IconSend className="size-4" stroke={2} />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Fila inferior: Globito flotante + Botón circular */}
      <div className="flex items-center gap-3">
        <AnimatePresence>
          {showBubble && !isOpen && (
            <motion.div
              initial={{ opacity: 0, x: 12, scale: 0.92 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 8, scale: 0.92 }}
              transition={{ type: 'spring', stiffness: 320, damping: 24 }}
              onClick={handleToggle}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => e.key === 'Enter' && handleToggle()}
              className="group relative flex items-center gap-2.5 rounded-2xl border border-border/90 bg-white py-2.5 pl-3.5 pr-2.5 shadow-[0_10px_25px_-6px_rgba(6,28,19,0.18)] cursor-pointer hover:border-primary/40 transition-colors"
            >
              <div className="min-w-[165px] text-left overflow-hidden">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={bubbleIndex}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.25 }}
                  >
                    <p className="text-xs font-semibold text-foreground leading-tight">
                      {activeBubble.title}
                    </p>
                    <p className="mt-0.5 text-[11px] text-muted-foreground leading-tight">
                      {activeBubble.subtitle}
                    </p>
                  </motion.div>
                </AnimatePresence>
              </div>

              <button
                type="button"
                onClick={handleDismissBubble}
                aria-label="Ocultar aviso"
                className="flex size-5 shrink-0 items-center justify-center rounded-full text-muted-foreground/70 hover:bg-muted hover:text-foreground cursor-pointer"
              >
                <IconX className="size-3" stroke={2.2} />
              </button>

              {/* Flecha del globo apuntando al botón */}
              <span className="absolute -right-1.5 top-1/2 size-3 -translate-y-1/2 rotate-45 border-r border-t border-border/90 bg-white" />
            </motion.div>
          )}
        </AnimatePresence>

        <motion.button
          type="button"
          onClick={handleToggle}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.94 }}
          aria-label={isOpen ? 'Cerrar WhatsApp' : 'Abrir consulta por WhatsApp'}
          className="relative flex size-15 sm:size-16 items-center justify-center rounded-full bg-[#25D366] text-white shadow-[0_10px_25px_-5px_rgba(37,211,102,0.55)] transition-colors hover:bg-[#20bd5a] cursor-pointer"
        >
          {isOpen ? (
            <IconX className="size-6.5" stroke={2.2} />
          ) : (
            <IconBrandWhatsapp className="size-8 sm:size-8.5" stroke={2} />
          )}
        </motion.button>
      </div>
    </div>
  );
}
