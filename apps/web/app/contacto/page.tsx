'use client';

import React, { useState } from 'react';
import {
  IconBrandWhatsapp,
  IconCheck,
  IconClock,
  IconLoader2,
  IconMail,
  IconMapPin,
  IconSend,
} from '@tabler/icons-react';
import { ContentWidth } from '@/components/ContentWidth';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { _Hero } from '@/sections/_Hero';

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
  });
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('loading');

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (!response.ok) throw new Error('Error en el envío');

      setStatus('success');
      setFormData({ name: '', email: '', phone: '', subject: '', message: '' });
    } catch {
      // Respaldo directo al cliente de correo si la API aún no tiene credenciales configuradas
      const subject = encodeURIComponent(`[Web ICIPRO] ${formData.subject}`);
      const body = encodeURIComponent(
        `Nombre: ${formData.name}\nCorreo: ${formData.email}\nTeléfono: ${formData.phone || 'No especificado'}\n\nMensaje:\n${formData.message}`,
      );
      window.location.href = `mailto:administracion@iciproperu.com?subject=${subject}&body=${body}`;
      setStatus('idle');
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <_Hero
        image="/contact-hero.png"
        imageAlt="Contacto ICIPRO PERÚ"
        currentPage="Contacto"
        title="Impulsa tu futuro hoy mismo"
        description="Estamos a tu disposición para resolver consultas sobre cursos, diplomados, convenios corporativos y certificaciones."
      />

      <section className="py-12 sm:py-16 lg:py-20">
        <ContentWidth>
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
            {/* Columna Izquierda: Formulario */}
            <div className="lg:col-span-7">
              <div className="rounded-2xl border border-border/90 bg-card p-6 sm:p-8 lg:p-10 shadow-[0_14px_36px_-14px_rgba(6,28,19,0.08)]">
                <div className="mb-6">
                  <h2 className="text-xl sm:text-2xl font-bold text-foreground">
                    Envíanos un mensaje
                  </h2>
                  <p className="mt-1 text-xs sm:text-sm text-muted-foreground">
                    Completa el formulario y nuestro equipo académico te responderá a la brevedad.
                  </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <label htmlFor="name" className="text-xs font-semibold text-foreground">
                        Nombre completo
                      </label>
                      <Input
                        id="name"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        placeholder="Ej. Juan Pérez Quispe"
                        required
                        disabled={status === 'loading'}
                        className="h-11 rounded-xl border-input bg-background text-sm focus-visible:ring-primary"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label htmlFor="email" className="text-xs font-semibold text-foreground">
                        Correo electrónico
                      </label>
                      <Input
                        id="email"
                        name="email"
                        type="email"
                        value={formData.email}
                        onChange={handleChange}
                        placeholder="ejemplo@correo.com"
                        required
                        disabled={status === 'loading'}
                        className="h-11 rounded-xl border-input bg-background text-sm focus-visible:ring-primary"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <label htmlFor="phone" className="text-xs font-semibold text-foreground">
                        Celular / WhatsApp{' '}
                        <span className="font-normal text-muted-foreground">(opcional)</span>
                      </label>
                      <Input
                        id="phone"
                        name="phone"
                        type="tel"
                        value={formData.phone}
                        onChange={handleChange}
                        placeholder="999 999 999"
                        disabled={status === 'loading'}
                        className="h-11 rounded-xl border-input bg-background text-sm focus-visible:ring-primary"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label htmlFor="subject" className="text-xs font-semibold text-foreground">
                        Asunto
                      </label>
                      <Input
                        id="subject"
                        name="subject"
                        value={formData.subject}
                        onChange={handleChange}
                        placeholder="Información sobre cursos"
                        required
                        disabled={status === 'loading'}
                        className="h-11 rounded-xl border-input bg-background text-sm focus-visible:ring-primary"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="message" className="text-xs font-semibold text-foreground">
                      Mensaje
                    </label>
                    <Textarea
                      id="message"
                      name="message"
                      value={formData.message}
                      onChange={handleChange}
                      placeholder="Cuéntanos en qué programa estás interesado o cómo podemos ayudarte..."
                      required
                      disabled={status === 'loading'}
                      className="min-h-[150px] rounded-xl border-input bg-background text-sm focus-visible:ring-primary resize-none"
                    />
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-1">
                    <button
                      type="submit"
                      disabled={status === 'loading'}
                      className="inline-flex h-11 sm:h-12 items-center justify-center gap-2 rounded-full bg-primary px-8 text-sm font-semibold text-primary-foreground shadow-sm transition-all hover:bg-primary/90 active:scale-95 disabled:opacity-75 cursor-pointer"
                    >
                      {status === 'loading' ? (
                        <>
                          <IconLoader2 className="size-4.5 animate-spin" stroke={2} />
                          <span>Enviando mensaje...</span>
                        </>
                      ) : (
                        <>
                          <span>Enviar mensaje</span>
                          <IconSend className="size-4" stroke={1.9} />
                        </>
                      )}
                    </button>

                    {status === 'success' && (
                      <p className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-primary">
                        <IconCheck className="size-4.5 shrink-0" stroke={2.2} />
                        <span>Mensaje enviado a administracion@iciproperu.com</span>
                      </p>
                    )}
                  </div>
                </form>
              </div>
            </div>

            {/* Columna Derecha: Información Directa y Mapa */}
            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-2xl border border-border/90 bg-card shadow-[0_14px_36px_-14px_rgba(6,28,19,0.08)]">
                <div className="p-6 sm:p-8 border-b border-border">
                  <h3 className="text-lg font-bold text-foreground mb-6">Información Directa</h3>

                  <div className="space-y-5">
                    <ContactDetail
                      icon={<IconBrandWhatsapp className="size-5 text-primary" stroke={1.75} />}
                      label="WhatsApp / Celular"
                      value="+51 947 979 136"
                      href="https://wa.me/51947979136"
                    />
                    <ContactDetail
                      icon={<IconMail className="size-5 text-primary" stroke={1.75} />}
                      label="Correo Electrónico"
                      value="administracion@iciproperu.com"
                      href="mailto:administracion@iciproperu.com"
                    />
                    <ContactDetail
                      icon={<IconMapPin className="size-5 text-primary" stroke={1.75} />}
                      label="Ubicación"
                      value="Calle Tres de Mayo L2 Santiago, Santa Rosa de Lima"
                    />
                    <ContactDetail
                      icon={<IconClock className="size-5 text-primary" stroke={1.75} />}
                      label="Horario de Atención"
                      value="Lunes a Domingo: 07:00 AM - 12:00 PM"
                    />
                  </div>
                </div>

                {/* Mapa */}
                <div className="h-60 sm:h-64 w-full bg-muted">
                  <iframe
                    title="Ubicación ICIPRO PERÚ"
                    src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d15618.42!2d-77.17!3d-11.79!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x9105d5f4b7b9b0b1%3A0x0!2sSanta%20Rosa%2C%20Lima!5e0!3m2!1ses!2spe!4v1"
                    className="h-full w-full"
                    style={{ border: 0 }}
                    allowFullScreen
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                </div>
              </div>
            </div>
          </div>
        </ContentWidth>
      </section>
    </div>
  );
}

function ContactDetail({
  icon,
  label,
  value,
  href,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  href?: string;
}) {
  return (
    <div className="flex items-start gap-3.5">
      <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-secondary">
        {icon}
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-xs font-medium text-muted-foreground">{label}</p>
        {href ? (
          <a
            href={href}
            target={href.startsWith('http') ? '_blank' : undefined}
            rel={href.startsWith('http') ? 'noopener noreferrer' : undefined}
            className="mt-0.5 block text-sm font-semibold text-foreground hover:text-primary transition-colors break-all"
          >
            {value}
          </a>
        ) : (
          <p className="mt-0.5 text-sm font-semibold text-foreground">{value}</p>
        )}
      </div>
    </div>
  );
}
