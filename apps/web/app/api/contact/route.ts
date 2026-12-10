import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const { name, email, phone, subject, message } = await request.json();

    if (!name || !email || !subject || !message) {
      return NextResponse.json(
        { error: 'Todos los campos obligatorios deben estar completos.' },
        { status: 400 },
      );
    }

    const resendApiKey = process.env.RESEND_API_KEY;
    if (!resendApiKey) {
      return NextResponse.json({ error: 'Servicio de correo no configurado.' }, { status: 503 });
    }

    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: 'Web ICIPRO PERÚ <notificaciones@iciproperu.com>',
        to: ['administracion@iciproperu.com'],
        reply_to: email,
        subject: `[Contacto Web] ${subject}`,
        html: `
          <div style="font-family: sans-serif; color: #111827; max-width: 600px;">
            <h2 style="color: #0d3b28;">Nuevo mensaje desde la web de ICIPRO PERÚ</h2>
            <p><strong>Nombre:</strong> ${name}</p>
            <p><strong>Correo:</strong> ${email}</p>
            <p><strong>Celular / WhatsApp:</strong> ${phone || 'No especificado'}</p>
            <p><strong>Asunto:</strong> ${subject}</p>
            <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 16px 0;" />
            <p style="white-space: pre-line;">${message}</p>
          </div>
        `,
      }),
    });

    if (!res.ok) {
      const errorData = await res.json();
      return NextResponse.json({ error: errorData }, { status: 500 });
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: 'Error interno al enviar el mensaje.' }, { status: 500 });
  }
}
