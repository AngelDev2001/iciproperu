'use client';

import React from 'react';
import { QRCodeSVG } from 'qrcode.react';
import dayjs from 'dayjs';
import 'dayjs/locale/es';

dayjs.locale('es');

export interface CertificateSyllabusItem {
  topic: string;
  score: number;
}

export interface CertificateData {
  studentName: string;
  documentType?: string;
  documentNumber?: string;
  courseName: string;
  courseHours: number;
  certificateCode: string;
  status?: string;
  createdAt?: string;
  approvedAt?: string | null;
  issueDate: string;
  syllabus: CertificateSyllabusItem[];
}

const SCORE_WORDS: Record<number, string> = {
  0: 'Cero',
  1: 'Uno',
  2: 'Dos',
  3: 'Tres',
  4: 'Cuatro',
  5: 'Cinco',
  6: 'Seis',
  7: 'Siete',
  8: 'Ocho',
  9: 'Nueve',
  10: 'Diez',
  11: 'Once',
  12: 'Doce',
  13: 'Trece',
  14: 'Catorce',
  15: 'Quince',
  16: 'Dieciséis',
  17: 'Diecisiete',
  18: 'Dieciocho',
  19: 'Diecinueve',
  20: 'Veinte',
};

const MM_TO_PX = 3.7795275591;

const PRINT_STYLES = `
  @media print {
    @page {
      margin: 0;
    }

    @page landscape-page {
      size: 297mm 210mm;
      margin: 0;
    }

    @page portrait-page {
      size: 210mm 297mm;
      margin: 0;
    }

    html,
    body {
      width: auto !important;
      height: auto !important;
      margin: 0 !important;
      padding: 0 !important;
      background: #ffffff !important;
      overflow: visible !important;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }

    .print-root,
    .print-main,
    .print-canvas,
    .print-pages,
    .print-wrapper {
      display: block !important;
      position: static !important;
      width: auto !important;
      height: auto !important;
      min-height: 0 !important;
      margin: 0 !important;
      padding: 0 !important;
      background: #ffffff !important;
      overflow: visible !important;
      transform: none !important;
    }

    .page-landscape {
      display: block !important;
      page: landscape-page;
      break-after: page;
      page-break-after: always;
      width: 297mm !important;
      height: 209.6mm !important;
      transform: none !important;
      margin: 0 !important;
      box-shadow: none !important;
    }

    .page-portrait {
      display: block !important;
      page: portrait-page;
      break-after: avoid;
      page-break-after: avoid;
      width: 210mm !important;
      height: 296.6mm !important;
      transform: none !important;
      margin: 0 !important;
      box-shadow: none !important;
    }

    * {
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
  }
`;

const InstitutionalHeader = () => (
  <div className="space-y-1.5 text-center">
    <h2 className="text-[19px] font-bold tracking-[0.04em] text-[#004d40]">
      INSTITUTO DE CAPACITACIÓN INTEGRAL PROFESIONAL
    </h2>
    <p className="font-serif text-[25px] font-semibold tracking-[0.06em] text-[#9e7b47]">
      &ldquo;SANTA ROSA DE LIMA&rdquo;
    </p>
    <div className="pt-0.5 text-[10px] font-medium tracking-[0.03em] text-zinc-500">
      <p>Inscrito en la Superintendencia Nacional de los Registros Públicos</p>
      <p className="uppercase">Partida Electrónica Nº 11293042 &bull; RUC Nº 20610542124</p>
    </div>
  </div>
);

const CertificateFront = ({ data }: { data: CertificateData }) => {
  const startDateFormatted = data.createdAt
    ? dayjs(data.createdAt).format('DD/MM/YYYY')
    : 'Por confirmar';

  const emissionDateFormatted =
    data.issueDate && data.issueDate !== 'Fecha no disponible'
      ? `Lima, ${data.issueDate}`
      : `Lima, ${dayjs().format('DD [de] MMMM [del] YYYY')}`;

  // Escala tipográfica sutil si el nombre o el curso son extensos
  const isLongStudentName = data.studentName.length > 34;
  const isLongCourseName = data.courseName.length > 55;

  return (
    <div className="relative h-full w-full overflow-hidden bg-white p-[11mm] font-sans text-zinc-900">
      {/* Marca de agua sutil */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-[0.035]">
        <img src="/logo-iciproperu.png" alt="" className="w-[520px]" />
      </div>

      {/* Marco doble institucional */}
      <div className="relative flex h-full w-full flex-col border border-[#b08d57] p-[3px]">
        <div className="flex h-full w-full flex-col justify-between border-[2.5px] border-[#b08d57] px-12 py-7">
          {/* Encabezado */}
          <InstitutionalHeader />

          {/* Cuerpo central con amplio respiro */}
          <div className="my-auto flex flex-col items-center space-y-4 py-2 text-center">
            <div className="space-y-1">
              <h1 className="font-serif text-[46px] leading-none tracking-[0.03em] text-zinc-800">
                Certificado
              </h1>
              <p className="text-[11px] font-semibold tracking-[0.22em] text-zinc-500 uppercase">
                Se otorga el presente a
              </p>
            </div>

            {/* Nombre del estudiante */}
            <div className="w-full max-w-4xl border-b border-[#b08d57]/40 px-6 pb-2">
              <h3
                className={
                  isLongStudentName
                    ? 'text-[28px] font-bold leading-snug tracking-tight text-zinc-900'
                    : 'text-[34px] font-bold leading-tight tracking-tight text-zinc-900'
                }
              >
                {data.studentName}
              </h3>
            </div>

            {/* Bloque del curso con espacio suficiente para títulos largos */}
            <div className="flex w-full max-w-4xl flex-col items-center space-y-3 pt-1">
              <p className="text-[14px] text-zinc-600">
                Por haber participado y aprobado satisfactoriamente el curso de especialización:
              </p>

              <div className="w-full max-w-3xl border-y-2 border-[#b08d57] bg-[#004d40] px-8 py-3.5">
                <h4
                  className={
                    isLongCourseName
                      ? 'text-[16px] font-bold uppercase leading-snug tracking-[0.04em] text-white'
                      : 'text-[19px] font-bold uppercase leading-snug tracking-[0.05em] text-white'
                  }
                >
                  {data.courseName}
                </h4>
              </div>

              <p className="pt-0.5 text-[11.5px] leading-relaxed text-zinc-600">
                Organizado por{' '}
                <span className="font-semibold text-zinc-800">
                  ICIPRO PERÚ &ndash; SANTA ROSA DE LIMA
                </span>
                , desarrollado en la modalidad de{' '}
                <span className="font-semibold uppercase text-zinc-800">Educación Virtual</span>.
              </p>
            </div>
          </div>

          {/* Pie: Metadatos + Firmas + QR */}
          <div className="w-full space-y-5">
            <div className="grid grid-cols-4 divide-x divide-zinc-200 border-y border-zinc-200 bg-zinc-50/70 py-2">
              <div className="px-3 text-center">
                <p className="text-[8.5px] font-semibold tracking-[0.12em] text-zinc-400 uppercase">
                  Fecha de Inicio
                </p>
                <p className="mt-0.5 text-[12.5px] font-bold tabular-nums text-zinc-800">
                  {startDateFormatted}
                </p>
              </div>
              <div className="px-3 text-center">
                <p className="text-[8.5px] font-semibold tracking-[0.12em] text-zinc-400 uppercase">
                  Duración Académica
                </p>
                <p className="mt-0.5 text-[12.5px] font-bold tabular-nums text-zinc-800">
                  {data.courseHours} horas lectivas
                </p>
              </div>
              <div className="px-3 text-center">
                <p className="text-[8.5px] font-semibold tracking-[0.12em] text-zinc-400 uppercase">
                  Código de Registro
                </p>
                <p className="mt-0.5 text-[12.5px] font-bold tracking-wide tabular-nums text-[#004d40]">
                  {data.certificateCode}
                </p>
              </div>
              <div className="px-3 text-center">
                <p className="text-[8.5px] font-semibold tracking-[0.12em] text-zinc-400 uppercase">
                  Lugar y Emisión
                </p>
                <p className="mt-0.5 text-[12.5px] font-bold text-zinc-800">
                  {emissionDateFormatted}
                </p>
              </div>
            </div>

            <div className="flex items-end justify-between px-8">
              <div className="w-48 text-center">
                <img
                  src="/firma1.png"
                  alt=""
                  className="relative z-10 mx-auto -mb-[14px] h-14 mix-blend-multiply"
                />
                <div className="w-full border-t border-zinc-400" />
                <p className="mt-1.5 text-[9.5px] font-bold tracking-wide text-zinc-800 uppercase">
                  Lic. Angel Emilio Gala Flores
                </p>
                <p className="text-[8px] tracking-wider text-zinc-500 uppercase">
                  Coordinador Académico
                </p>
                <p className="text-[8px] font-semibold tracking-wider text-zinc-600 uppercase">
                  ICIPRO PERÚ
                </p>
              </div>

              <div className="flex flex-col items-center gap-2">
                <div className="border border-zinc-200 bg-white p-1.5">
                  <QRCodeSVG
                    value={`https://iciproperu.com/verificar/${data.certificateCode}`}
                    size={76}
                    level="H"
                    fgColor="#004d40"
                    includeMargin={false}
                    imageSettings={{
                      src: '/logo-iciproperu.png',
                      height: 18,
                      width: 18,
                      excavate: true,
                    }}
                  />
                </div>
                <img src="/logo-peru-educa.png" alt="PeruEduca" className="h-6 opacity-70" />
              </div>

              <div className="w-48 text-center">
                <img
                  src="/firma2.png"
                  alt=""
                  className="relative z-10 mx-auto -mb-[14px] h-14 mix-blend-multiply"
                />
                <div className="w-full border-t border-zinc-400" />
                <p className="mt-1.5 text-[9.5px] font-bold tracking-wide text-zinc-800 uppercase">
                  Robert Flores Menzala
                </p>
                <p className="text-[8px] tracking-wider text-zinc-500 uppercase">
                  Director Académico
                </p>
                <p className="text-[8px] font-semibold tracking-wider text-zinc-600 uppercase">
                  ICIPRO PERÚ
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const CertificateBack = ({ data }: { data: CertificateData }) => {
  const modulesCount = data.syllabus.length || 1;
  const hoursPerModule = Math.max(1, Math.round(data.courseHours / modulesCount));

  const averageScore =
    data.syllabus.length > 0
      ? Math.round(
          data.syllabus.reduce((acc, item) => acc + Number(item.score || 0), 0) /
            data.syllabus.length,
        )
      : 18;

  const averageWord = SCORE_WORDS[averageScore] ?? '';
  const registryNumber =
    data.certificateCode && data.certificateCode !== 'PENDIENTE'
      ? data.certificateCode.replace(/^SRL/i, '')
      : '000000';
  const registryYear = dayjs(data.approvedAt || data.createdAt || new Date()).format('YYYY');

  const emissionDateFormatted =
    data.issueDate && data.issueDate !== 'Fecha no disponible'
      ? `Lima, ${data.issueDate}`
      : `Lima, ${dayjs().format('DD [de] MMMM [del] YYYY')}`;

  return (
    <div className="relative flex h-full w-full flex-col overflow-hidden bg-white p-[12mm] font-sans text-zinc-800">
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-[0.025]">
        <img src="/logo-iciproperu.png" alt="" className="w-[480px]" />
      </div>

      <div className="relative z-10 flex h-full flex-col">
        {/* Encabezado */}
        <InstitutionalHeader />

        {/* Título de documento */}
        <div className="mt-5 border-b-2 border-[#004d40] pb-2 text-center">
          <h2 className="text-xl font-bold tracking-[0.12em] text-zinc-800 uppercase">
            Constancia de Notas
          </h2>
        </div>

        {/* Ficha resumen del participante */}
        <div className="mt-5 grid grid-cols-12 gap-6 border border-zinc-200 bg-zinc-50/80 p-4">
          <div className="col-span-7 space-y-2.5 text-[12.5px]">
            <div className="grid grid-cols-[110px_1fr] items-baseline gap-2">
              <span className="text-[10px] font-bold tracking-wider text-zinc-400 uppercase">
                Otorgado a:
              </span>
              <span className="font-bold text-zinc-900">{data.studentName}</span>
            </div>
            <div className="grid grid-cols-[110px_1fr] items-baseline gap-2">
              <span className="text-[10px] font-bold tracking-wider text-zinc-400 uppercase">
                Programa:
              </span>
              <span className="font-bold uppercase leading-snug text-zinc-900">
                {data.courseName}
              </span>
            </div>
          </div>

          <div className="col-span-5 space-y-2.5 border-l border-zinc-200 pl-5 text-[12.5px]">
            <div className="grid grid-cols-[95px_1fr] items-baseline gap-2">
              <span className="text-[10px] font-bold tracking-wider text-zinc-400 uppercase">
                Registro:
              </span>
              <span className="font-bold tracking-wide tabular-nums text-[#9e7b47]">
                {data.certificateCode}
              </span>
            </div>
            <div className="grid grid-cols-[95px_1fr] items-baseline gap-2">
              <span className="text-[10px] font-bold tracking-wider text-zinc-400 uppercase">
                Emisión:
              </span>
              <span className="font-semibold text-zinc-800">{emissionDateFormatted}</span>
            </div>
          </div>
        </div>

        {/* Tabla de calificaciones */}
        <div className="mt-5 flex-1">
          <table className="w-full border-collapse border border-zinc-200">
            <thead>
              <tr className="bg-[#004d40] text-[10px] font-semibold tracking-wider text-white uppercase">
                <th className="w-16 px-3.5 py-2.5 text-left">Mód.</th>
                <th className="px-3.5 py-2.5 text-left">Unidades Temáticas</th>
                <th className="w-20 px-3.5 py-2.5 text-center">Horas</th>
                <th className="w-24 px-3.5 py-2.5 text-center">Nota</th>
              </tr>
            </thead>
            <tbody className="text-[12px]">
              {data.syllabus.map((item, index) => (
                <tr
                  key={index}
                  className="border-b border-zinc-200/80 odd:bg-white even:bg-zinc-50/40"
                >
                  <td className="px-3.5 py-2.5 font-semibold tabular-nums text-zinc-400">
                    {(index + 1).toString().padStart(2, '0')}
                  </td>
                  <td className="px-3.5 py-2.5 font-medium leading-snug text-zinc-800">
                    {item.topic}
                  </td>
                  <td className="px-3.5 py-2.5 text-center tabular-nums text-zinc-600">
                    {hoursPerModule}
                  </td>
                  <td className="px-3.5 py-2.5 text-center font-bold tabular-nums text-[#004d40]">
                    {item.score}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Resumen legal y promedio */}
          <div className="mt-4 space-y-1.5 px-1 text-[11px] leading-relaxed text-zinc-600 uppercase">
            <p>
              Total de horas académicas:{' '}
              <span className="font-bold tabular-nums text-zinc-900">
                {data.courseHours} horas lectivas
              </span>
            </p>
            <p>
              Calificación promedio final:{' '}
              <span className="font-bold tabular-nums text-zinc-900">
                {averageScore} {averageWord ? `(${averageWord})` : ''}
              </span>
            </p>
            <p>
              Coordinador / Asesor:{' '}
              <span className="font-bold text-zinc-900">Lic. Angel Emilio Gala Flores</span>
            </p>
            <p className="pt-1 font-bold text-zinc-800">
              Según consta en los registros institucionales, Libro 02, Registro Nº{' '}
              <span className="tabular-nums">
                {registryNumber}-{registryYear}
              </span>
            </p>
          </div>
        </div>

        {/* Convenios */}
        <div className="mt-auto flex flex-col items-center gap-2.5 border-t border-zinc-200 py-5">
          <p className="text-[9.5px] font-bold tracking-[0.15em] text-zinc-400 uppercase">
            En colaboración con
          </p>
          <div className="flex items-center justify-center gap-9">
            <img src="/logo-hbn-agency.png" alt="HBN" className="h-9 object-contain" />
            <img
              src="/logo-policia-emprendedor.png"
              alt="Policía Emprendedor"
              className="h-9 object-contain"
            />
            <img
              src="/logo-legaliter-bufette-juridico.png"
              alt="Legaliter"
              className="h-9 object-contain"
            />
          </div>
        </div>

        {/* Firmas y QR */}
        <div className="flex items-end justify-between px-8 pb-2">
          <div className="w-44 text-center">
            <img
              src="/firma1.png"
              alt=""
              className="relative z-10 mx-auto -mb-[14px] h-14 mix-blend-multiply"
            />
            <div className="w-full border-t border-zinc-400" />
            <p className="mt-1.5 text-[9px] font-bold tracking-wide text-zinc-800 uppercase">
              Lic. Angel Emilio Gala Flores
            </p>
            <p className="text-[8px] tracking-wider text-zinc-500 uppercase">
              Coordinador Académico
            </p>
            <p className="text-[8px] font-semibold tracking-wider text-zinc-600 uppercase">
              ICIPRO PERÚ
            </p>
          </div>

          <div className="flex flex-col items-center gap-2">
            <div className="border border-zinc-200 bg-white p-1.5">
              <QRCodeSVG
                value={`https://iciproperu.com/verificar/${data.certificateCode}`}
                size={68}
                level="H"
                fgColor="#004d40"
                includeMargin={false}
                imageSettings={{
                  src: '/logo-iciproperu.png',
                  height: 16,
                  width: 16,
                  excavate: true,
                }}
              />
            </div>
            <img src="/logo-peru-educa.png" alt="PeruEduca" className="h-6 opacity-70" />
          </div>

          <div className="w-44 text-center">
            <img
              src="/firma2.png"
              alt=""
              className="relative z-10 mx-auto -mb-[14px] h-14 mix-blend-multiply"
            />
            <div className="w-full border-t border-zinc-400" />
            <p className="mt-1.5 text-[9px] font-bold tracking-wide text-zinc-800 uppercase">
              Robert Flores Menzala
            </p>
            <p className="text-[8px] tracking-wider text-zinc-500 uppercase">Director Académico</p>
            <p className="text-[8px] font-semibold tracking-wider text-zinc-600 uppercase">
              ICIPRO PERÚ
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export function MultiPageCertificate({
  data,
  zoom = 100,
}: {
  data: CertificateData;
  zoom?: number;
}) {
  const scale = zoom / 100;

  const landscapeWidthPx = 297 * MM_TO_PX;
  const landscapeHeightPx = 210 * MM_TO_PX;

  const portraitWidthPx = 210 * MM_TO_PX;
  const portraitHeightPx = 297 * MM_TO_PX;

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: PRINT_STYLES }} />

      <div className="print-pages flex flex-col items-center gap-6 sm:gap-9">
        {/* Página 1: Anverso (A4 Horizontal) */}
        <div
          id="cert-page-front"
          className="print-wrapper scroll-mt-24 md:scroll-mt-16"
          style={{
            width: `${landscapeWidthPx * scale}px`,
            height: `${landscapeHeightPx * scale}px`,
          }}
        >
          <div
            className="page-landscape origin-top-left bg-white shadow-xl"
            style={{
              width: '297mm',
              height: '210mm',
              transform: `scale(${scale})`,
            }}
          >
            <CertificateFront data={data} />
          </div>
        </div>

        {/* Página 2: Reverso / Constancia de Notas (A4 Vertical) */}
        <div
          id="cert-page-back"
          className="print-wrapper scroll-mt-24 md:scroll-mt-16"
          style={{
            width: `${portraitWidthPx * scale}px`,
            height: `${portraitHeightPx * scale}px`,
          }}
        >
          <div
            className="page-portrait origin-top-left bg-white shadow-xl"
            style={{
              width: '210mm',
              height: '297mm',
              transform: `scale(${scale})`,
            }}
          >
            <CertificateBack data={data} />
          </div>
        </div>
      </div>
    </>
  );
}
