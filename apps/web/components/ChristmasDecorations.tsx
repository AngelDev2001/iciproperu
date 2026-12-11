'use client';

import React, { useEffect, useState } from 'react';

interface Snowflake {
  id: number;
  left: string;
  size: number;
  duration: string;
  delay: string;
  opacity: number;
  isCrystal: boolean;
}

function SnowflakeSVG({ size }: { size: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="text-white drop-shadow-[0_0_4px_rgba(255,255,255,0.65)]"
    >
      <line x1="12" y1="2" x2="12" y2="22" />
      <line x1="2" y1="12" x2="22" y2="12" />
      <line x1="4.93" y1="4.93" x2="19.07" y2="19.07" />
      <line x1="19.07" y1="4.93" x2="4.93" y2="19.07" />
      <path d="M9 4l3 3 3-3" />
      <path d="M9 20l3-3 3 3" />
      <path d="M4 9l3 3-3 3" />
      <path d="M20 9l-3 3 3 3" />
    </svg>
  );
}

/** Genera agujas de pino densas y orgánicas para una ramita realista */
function PineSprig({
  x,
  y,
  angle,
  scale = 1,
}: {
  x: number;
  y: number;
  angle: number;
  scale?: number;
}) {
  const needles = [
    // Capa profunda oscura (sombra)
    { dx: -16, dy: -9, w: 2.2, c: '#022C22' },
    { dx: -13, dy: -14, w: 2.0, c: '#022C22' },
    { dx: -6, dy: -17, w: 2.1, c: '#022C22' },
    { dx: 3, dy: -17, w: 2.0, c: '#022C22' },
    { dx: 11, dy: -14, w: 2.1, c: '#022C22' },
    { dx: 16, dy: -8, w: 2.0, c: '#022C22' },
    { dx: -15, dy: 10, w: 2.2, c: '#022C22' },
    { dx: -8, dy: 16, w: 2.1, c: '#022C22' },
    { dx: 2, dy: 17, w: 2.1, c: '#022C22' },
    { dx: 11, dy: 14, w: 2.0, c: '#022C22' },
    { dx: 16, dy: 7, w: 2.0, c: '#022C22' },
    // Capa media verde pino
    { dx: -14, dy: -6, w: 1.7, c: '#064E3B' },
    { dx: -10, dy: -12, w: 1.7, c: '#065F46' },
    { dx: -2, dy: -15, w: 1.7, c: '#064E3B' },
    { dx: 7, dy: -14, w: 1.7, c: '#065F46' },
    { dx: 14, dy: -10, w: 1.6, c: '#064E3B' },
    { dx: -13, dy: 7, w: 1.7, c: '#065F46' },
    { dx: -5, dy: 14, w: 1.7, c: '#064E3B' },
    { dx: 5, dy: 15, w: 1.7, c: '#065F46' },
    { dx: 13, dy: 11, w: 1.6, c: '#064E3B' },
    // Capa superior iluminada (brotes tiernos)
    { dx: -11, dy: -4, w: 1.2, c: '#059669' },
    { dx: -6, dy: -10, w: 1.2, c: '#10B981' },
    { dx: 1, dy: -12, w: 1.2, c: '#059669' },
    { dx: 9, dy: -10, w: 1.1, c: '#34D399' },
    { dx: -10, dy: 5, w: 1.2, c: '#10B981' },
    { dx: -2, dy: 11, w: 1.2, c: '#059669' },
    { dx: 7, dy: 11, w: 1.1, c: '#34D399' },
    // Toque sutil de escarcha en algunas puntas
    { dx: -7, dy: -11, w: 0.9, c: '#ECFDF5' },
    { dx: 6, dy: 12, w: 0.9, c: '#ECFDF5' },
  ];

  return (
    <g transform={`translate(${x}, ${y}) rotate(${angle}) scale(${scale})`}>
      {needles.map((n, i) => (
        <path
          key={i}
          d={`M0 0 Q${Number((n.dx * 0.55).toFixed(2))} ${Number((n.dy * 0.45).toFixed(2))} ${n.dx} ${n.dy}`}
          stroke={n.c}
          strokeWidth={n.w}
          strokeLinecap="round"
        />
      ))}
    </g>
  );
}

/** Ramillete de esquina realista con sombra, campanas 3D, acebo y esferas con reflejo */
function LushCornerGarlandSVG({ flip = false }: { flip?: boolean }) {
  const topSprigs = Array.from({ length: 34 }, (_, i) => {
    const t = i / 33;
    return {
      x: Number((16 + t * 250).toFixed(2)),
      y: Number((13 + Math.sin(t * Math.PI) * 9).toFixed(2)),
      angle: -35 + ((i * 29) % 70),
      scale: Number((0.92 + (i % 3) * 0.1).toFixed(2)),
    };
  });

  const sideSprigs = Array.from({ length: 32 }, (_, i) => {
    const t = i / 31;
    return {
      x: Number((13 + Math.sin(t * Math.PI) * 8).toFixed(2)),
      y: Number((18 + t * 230).toFixed(2)),
      angle: 55 + ((i * 31) % 70),
      scale: Number((0.9 + (i % 3) * 0.1).toFixed(2)),
    };
  });

  return (
    <svg
      width="285"
      height="270"
      viewBox="0 0 285 270"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={flip ? '-scale-x-100' : ''}
    >
      <defs>
        <filter id="garlandShadow" x="-15%" y="-15%" width="135%" height="135%">
          <feDropShadow dx="0" dy="5" stdDeviation="4.5" floodColor="#021810" floodOpacity="0.65" />
        </filter>
        <filter id="ornamentShadow" x="-25%" y="-25%" width="150%" height="150%">
          <feDropShadow dx="1" dy="3" stdDeviation="2.2" floodColor="#000000" floodOpacity="0.45" />
        </filter>

        {/* Gradientes metálicos y cristalinos */}
        <linearGradient id="goldBellBody" x1="0%" y1="0%" x2="100%" y2="20%">
          <stop offset="0%" stopColor="#B45309" />
          <stop offset="28%" stopColor="#FEF08A" />
          <stop offset="52%" stopColor="#F59E0B" />
          <stop offset="82%" stopColor="#92400E" />
          <stop offset="100%" stopColor="#FDE047" />
        </linearGradient>

        <radialGradient id="redBauble3D" cx="32%" cy="28%" r="72%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="14%" stopColor="#FCA5A5" />
          <stop offset="48%" stopColor="#DC2626" />
          <stop offset="85%" stopColor="#7F1D1D" />
          <stop offset="100%" stopColor="#450A0A" />
        </radialGradient>

        <radialGradient id="goldBauble3D" cx="32%" cy="28%" r="72%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="16%" stopColor="#FEF9C3" />
          <stop offset="50%" stopColor="#F59E0B" />
          <stop offset="85%" stopColor="#92400E" />
          <stop offset="100%" stopColor="#451A03" />
        </radialGradient>

        <linearGradient id="velvetRibbon" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#EF4444" />
          <stop offset="50%" stopColor="#B91C1C" />
          <stop offset="100%" stopColor="#7F1D1D" />
        </linearGradient>
      </defs>

      <g filter="url(#garlandShadow)">
        {/* Ramas leñosas centrales */}
        <path d="M10 13 Q135 26 268 11" stroke="#291509" strokeWidth="7" strokeLinecap="round" />
        <path d="M13 13 Q26 130 11 250" stroke="#291509" strokeWidth="7" strokeLinecap="round" />

        {/* Follaje denso horizontal y vertical */}
        {topSprigs.map((s, idx) => (
          <PineSprig key={`ts-${idx}`} x={s.x} y={s.y} angle={s.angle} scale={s.scale} />
        ))}
        {sideSprigs.map((s, idx) => (
          <PineSprig key={`ss-${idx}`} x={s.x} y={s.y} angle={s.angle} scale={s.scale} />
        ))}

        {/* Cuentas doradas entrelazadas entre las ramas */}
        <path
          d="M46 21 Q98 40 152 17 Q204 38 254 14"
          stroke="#FBBF24"
          strokeWidth="2.8"
          strokeDasharray="1 5.5"
          strokeLinecap="round"
        />
        <path
          d="M20 48 Q38 100 17 154 Q36 202 14 242"
          stroke="#FBBF24"
          strokeWidth="2.8"
          strokeDasharray="1 5.5"
          strokeLinecap="round"
        />

        {/* Hojas de acebo dentadas con nervadura y bayas brillantes */}
        {[
          { x: 96, y: 19, r: 14 },
          { x: 192, y: 17, r: -12 },
          { x: 19, y: 102, r: 78 },
          { x: 17, y: 188, r: 104 },
        ].map((h, i) => (
          <g
            key={`holly-${i}`}
            transform={`translate(${h.x}, ${h.y}) rotate(${h.r})`}
            filter="url(#ornamentShadow)"
          >
            <path
              d="M0 0 C-5 -6 -12 -5 -16 -9 C-15 -3 -20 0 -24 0 C-20 3 -15 5 -16 10 C-11 6 -5 6 0 0 Z"
              fill="#14532D"
              stroke="#052E16"
              strokeWidth="0.7"
            />
            <path
              d="M0 0 C5 -6 12 -5 16 -9 C15 -3 20 0 24 0 C20 3 15 5 16 10 C11 6 5 6 0 0 Z"
              fill="#166534"
              stroke="#052E16"
              strokeWidth="0.7"
            />
            {/* Nervadura central */}
            <path d="M-19 0 L19 0" stroke="#4ADE80" strokeWidth="0.6" strokeOpacity="0.6" />
            {/* Bayas 3D */}
            <circle cx="-3" cy="1.2" r="3.4" fill="url(#redBauble3D)" />
            <circle cx="3.2" cy="1.5" r="3.4" fill="url(#redBauble3D)" />
            <circle cx="0" cy="-2.8" r="3.4" fill="url(#redBauble3D)" />
          </g>
        ))}

        {/* Esferas 3D con casquillo metálico y aro */}
        {[
          { cx: 142, cy: 24, r: 10.5, grad: 'url(#redBauble3D)' },
          { cx: 230, cy: 17, r: 9.5, grad: 'url(#goldBauble3D)' },
          { cx: 23, cy: 142, r: 10, grad: 'url(#goldBauble3D)' },
          { cx: 17, cy: 222, r: 9, grad: 'url(#redBauble3D)' },
        ].map((b, i) => (
          <g key={`bauble-${i}`} filter="url(#ornamentShadow)">
            <circle
              cx={b.cx}
              cy={b.cy - b.r - 2}
              r="2"
              stroke="#FDE047"
              strokeWidth="1"
              fill="none"
            />
            <rect x={b.cx - 2.5} y={b.cy - b.r - 1} width="5" height="3" rx="0.8" fill="#F59E0B" />
            <circle cx={b.cx} cy={b.cy} r={b.r} fill={b.grad} />
          </g>
        ))}

        {/* === CAMPANAS METÁLICAS CON LAZO DE TERCIOPELO === */}
        <g transform="translate(15, 15)" filter="url(#ornamentShadow)">
          {/* Campana trasera */}
          <g transform="translate(29, 12) rotate(-20)">
            <path
              d="M0 3 C-9 3 -12 16 -16 25 L16 25 C12 16 9 3 0 3 Z"
              fill="url(#goldBellBody)"
              stroke="#78350F"
              strokeWidth="0.8"
            />
            <ellipse cx="0" cy="25" rx="16" ry="3.8" fill="#78350F" />
            <circle cx="0" cy="27" r="3.4" fill="#FDE047" />
          </g>

          {/* Campana principal */}
          <g transform="translate(15, 18) rotate(14)">
            <path
              d="M0 3 C-10 3 -14 18 -18 28 L18 28 C14 18 10 3 0 3 Z"
              fill="url(#goldBellBody)"
              stroke="#78350F"
              strokeWidth="0.8"
            />
            {/* Línea decorativa grabada en la campana */}
            <path d="M-13 21 Q0 23 13 21" stroke="#92400E" strokeWidth="1" fill="none" />
            <ellipse cx="0" cy="28" rx="18" ry="4.2" fill="#78350F" />
            <circle cx="0" cy="30.5" r="3.8" fill="#FEF08A" />
          </g>

          {/* Lazo de terciopelo rojo con pliegues */}
          <path
            d="M19 14 C6 0 -6 7 3 19 C9 22 15 18 19 14 Z"
            fill="url(#velvetRibbon)"
            stroke="#450A0A"
            strokeWidth="0.8"
          />
          <path
            d="M16 14 C9 8 4 11 7 16"
            stroke="#FCA5A5"
            strokeWidth="0.9"
            strokeOpacity="0.6"
            fill="none"
          />

          <path
            d="M23 14 C36 0 48 7 39 19 C33 22 27 18 23 14 Z"
            fill="url(#velvetRibbon)"
            stroke="#450A0A"
            strokeWidth="0.8"
          />
          <path
            d="M26 14 C33 8 38 11 35 16"
            stroke="#FCA5A5"
            strokeWidth="0.9"
            strokeOpacity="0.6"
            fill="none"
          />

          {/* Cintas colgantes con corte en V */}
          <path
            d="M18 16 L7 40 L12 37 L15 41 L20 18 Z"
            fill="#991B1B"
            stroke="#450A0A"
            strokeWidth="0.6"
          />
          <path
            d="M24 16 L35 39 L30 36 L27 40 L22 18 Z"
            fill="#B91C1C"
            stroke="#450A0A"
            strokeWidth="0.6"
          />

          {/* Nudo central */}
          <rect
            x="16.5"
            y="10"
            width="9"
            height="8.5"
            rx="2.5"
            fill="url(#velvetRibbon)"
            stroke="#FBBF24"
            strokeWidth="1.1"
          />
        </g>
      </g>
    </svg>
  );
}

/** Tramo central de guirnalda realista que se repite sin cortes */
function CenterGarlandSegmentSVG() {
  const needles = Array.from({ length: 44 }, (_, i) => {
    const t = i / 43;
    return {
      x: Number((6 + t * 388).toFixed(2)),
      y: Number((12 + Math.sin(t * Math.PI) * 7).toFixed(2)),
      angle: -30 + ((i * 23) % 60),
      scale: Number((0.88 + (i % 3) * 0.08).toFixed(2)),
    };
  });

  return (
    <svg
      width="400"
      height="58"
      viewBox="0 0 400 58"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="shrink-0"
    >
      <g filter="url(#garlandShadow)">
        {/* Tallo central */}
        <path d="M0 11 Q200 23 400 11" stroke="#291509" strokeWidth="6" strokeLinecap="round" />

        {/* Agujas de pino densas */}
        {needles.map((n, idx) => (
          <PineSprig key={idx} x={n.x} y={n.y} angle={n.angle} scale={n.scale} />
        ))}

        {/* Cuentas doradas entrelazadas */}
        <path
          d="M0 13 Q100 30 200 17 Q300 30 400 13"
          stroke="#FBBF24"
          strokeWidth="2.5"
          strokeDasharray="1 5.5"
          strokeLinecap="round"
        />

        {/* Campana metálica central */}
        <g transform="translate(200, 14)" filter="url(#ornamentShadow)">
          <path
            d="M0 2 C-8 2 -11 14 -15 22 L15 22 C11 14 8 2 0 2 Z"
            fill="url(#goldBellBody)"
            stroke="#78350F"
            strokeWidth="0.8"
          />
          <ellipse cx="0" cy="22" rx="15" ry="3.2" fill="#78350F" />
          <circle cx="0" cy="24.5" r="3" fill="#FEF08A" />
          <path d="M-2 2 C-7 -3 -11 0 -5 4 Z M2 2 C7 -3 11 0 5 4 Z" fill="url(#velvetRibbon)" />
        </g>

        {/* Esferas 3D */}
        {[
          { cx: 74, cy: 19, r: 8, grad: 'url(#redBauble3D)' },
          { cx: 138, cy: 22, r: 7.5, grad: 'url(#goldBauble3D)' },
          { cx: 262, cy: 22, r: 7.5, grad: 'url(#goldBauble3D)' },
          { cx: 326, cy: 19, r: 8, grad: 'url(#redBauble3D)' },
        ].map((b, i) => (
          <g key={i} filter="url(#ornamentShadow)">
            <rect
              x={b.cx - 2}
              y={b.cy - b.r - 1.5}
              width="4"
              height="2.5"
              rx="0.6"
              fill="#F59E0B"
            />
            <circle cx={b.cx} cy={b.cy} r={b.r} fill={b.grad} />
          </g>
        ))}
      </g>
    </svg>
  );
}

/** Escena navideña: Árbol de Navidad + Muñeco de nieve + Regalo */
function FestiveCornerSceneSVG() {
  return (
    <svg
      width="126"
      height="92"
      viewBox="0 0 126 92"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="drop-shadow-md"
    >
      <ellipse cx="62" cy="87" rx="52" ry="4" fill="#0F172A" fillOpacity="0.22" />

      {/* === ÁRBOL DE NAVIDAD === */}
      <rect x="29" y="74" width="8" height="12" rx="1.5" fill="#78350F" />
      <path d="M33 42L10 75H56L33 42Z" fill="#065F46" />
      <path d="M33 27L14 55H52L33 27Z" fill="#047857" />
      <path d="M33 14L19 37H47L33 14Z" fill="#059669" />

      {/* Estrella dorada */}
      <path
        d="M33 4L35.2 9.5L41 10L36.6 13.8L38 19.5L33 16.4L28 19.5L29.4 13.8L25 10L30.8 9.5L33 4Z"
        fill="#FBBF24"
      />

      {/* Esferas del árbol */}
      <circle cx="27" cy="33" r="2.2" fill="#EF4444" />
      <circle cx="39" cy="31" r="2.2" fill="#FDE047" />
      <circle cx="23" cy="50" r="2.5" fill="#FDE047" />
      <circle cx="35" cy="47" r="2.5" fill="#EF4444" />
      <circle cx="43" cy="51" r="2.2" fill="#38BDF8" />
      <circle cx="20" cy="68" r="2.6" fill="#EF4444" />
      <circle cx="33" cy="65" r="2.6" fill="#FDE047" />
      <circle cx="45" cy="69" r="2.6" fill="#EF4444" />

      {/* === REGALO NAVIDEÑO === */}
      <rect x="48" y="72" width="16" height="14" rx="2" fill="#DC2626" />
      <rect x="54.5" y="72" width="3" height="14" fill="#FBBF24" />
      <rect x="48" y="77.5" width="16" height="3" fill="#FBBF24" />
      <path
        d="M56 72C53 68 50 70 53 72M56 72C59 68 62 70 59 72"
        stroke="#FBBF24"
        strokeWidth="1.8"
      />

      {/* === MUÑECO DE NIEVE CON GORRO DE PAPÁ NOEL === */}
      <path d="M72 60L62 53M65 55L63 50" stroke="#78350F" strokeWidth="1.8" strokeLinecap="round" />
      <path
        d="M102 60L112 53M109 55L111 50"
        stroke="#78350F"
        strokeWidth="1.8"
        strokeLinecap="round"
      />

      <circle cx="87" cy="67" r="16" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
      <circle cx="87" cy="63" r="1.6" fill="#1E293B" />
      <circle cx="87" cy="69" r="1.6" fill="#1E293B" />

      <circle cx="87" cy="43" r="11.5" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />

      <path
        d="M76.5 52C80 54.2 94 54.2 97.5 52"
        stroke="#DC2626"
        strokeWidth="4.8"
        strokeLinecap="round"
      />
      <path d="M92.5 53L94.5 64" stroke="#DC2626" strokeWidth="4.2" strokeLinecap="round" />
      <path
        d="M92.5 53L94.5 64"
        stroke="#FBBF24"
        strokeWidth="1.2"
        strokeDasharray="2 3"
        strokeLinecap="round"
      />

      <circle cx="83.5" cy="41.5" r="1.4" fill="#0F172A" />
      <circle cx="90.5" cy="41.5" r="1.4" fill="#0F172A" />
      <path d="M87 43.5L93 45L87 46.5V43.5Z" fill="#F97316" />

      <path
        d="M76.5 34.5C76.5 26 86 22 96.5 25C99.5 26 102.5 29 103.5 33L99.5 34C96.5 30 91 29 87 30L76.5 34.5Z"
        fill="#DC2626"
      />
      <circle cx="104" cy="33.5" r="3" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1" />
      <rect
        x="75"
        y="32"
        width="24"
        height="4.8"
        rx="2.4"
        fill="#FFFFFF"
        stroke="#E2E8F0"
        strokeWidth="1"
      />
    </svg>
  );
}

/** Silueta minimalista del trineo de Papá Noel */
function SantaSleighSVG() {
  return (
    <svg width="110" height="32" viewBox="0 0 110 32" fill="none" className="opacity-80">
      <path d="M2 24C14 24 22 20 30 22" stroke="#FDE68A" strokeWidth="1.5" strokeDasharray="3 3" />
      <path
        d="M26 24H48M28 24C25 24 24 21 26 20M31 15H44L47 21H29L31 15Z"
        stroke="#FDE68A"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="36" cy="11" r="3" fill="#FCA5A5" />
      <path d="M33 10L36 6L39 10H33Z" fill="#EF4444" />
      <path d="M46 17L88 15" stroke="#FDE68A" strokeWidth="1" strokeOpacity="0.7" />
      <g fill="#FDE68A">
        <ellipse cx="68" cy="17" rx="5" ry="2.5" />
        <circle cx="73" cy="13" r="2" />
        <path d="M73 11L74 8M73 11L71 8" stroke="#FDE68A" strokeWidth="1.2" />
        <ellipse cx="90" cy="15" rx="5" ry="2.5" />
        <circle cx="95" cy="11" r="2" />
        <path d="M95 9L96 6M95 9L93 6" stroke="#FDE68A" strokeWidth="1.2" />
        <circle cx="97.5" cy="11" r="1.3" fill="#EF4444" />
      </g>
    </svg>
  );
}

export function ChristmasDecorations() {
  const [enabled, setEnabled] = useState(true);
  const [snowflakes, setSnowflakes] = useState<Snowflake[]>([]);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      setEnabled(false);
      return;
    }

    const flakes: Snowflake[] = Array.from({ length: 36 }, (_, i) => {
      const isCrystal = i % 2 === 0;
      return {
        id: i,
        left: `${(Math.random() * 98).toFixed(2)}%`,
        size: isCrystal
          ? Math.round(Math.random() * 9 + 11)
          : Number((Math.random() * 4 + 3.5).toFixed(1)),
        duration: `${(Math.random() * 11 + 12).toFixed(1)}s`,
        delay: `${(Math.random() * -18).toFixed(1)}s`,
        opacity: Number(
          (isCrystal ? Math.random() * 0.35 + 0.55 : Math.random() * 0.4 + 0.35).toFixed(2),
        ),
        isCrystal,
      };
    });

    setSnowflakes(flakes);
  }, []);

  return (
    <>
      <style jsx global>{`
        @keyframes snowfall-crystal {
          0% {
            transform: translateY(-10vh) translateX(0px) rotate(0deg);
          }
          50% {
            transform: translateY(50vh) translateX(18px) rotate(180deg);
          }
          100% {
            transform: translateY(105vh) translateX(-12px) rotate(360deg);
          }
        }

        @keyframes sleigh-fly {
          0% {
            transform: translateX(-160px) translateY(8px);
            opacity: 0;
          }
          10% {
            opacity: 0.85;
          }
          85% {
            opacity: 0.85;
          }
          100% {
            transform: translateX(105vw) translateY(-12px);
            opacity: 0;
          }
        }

        .animate-snowfall-crystal {
          animation-name: snowfall-crystal;
          animation-timing-function: linear;
          animation-iteration-count: infinite;
        }

        .animate-sleigh-fly {
          animation: sleigh-fly 26s linear infinite;
        }
      `}</style>

      {enabled && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-40 overflow-hidden select-none"
        >
          {/* Sombra ambiental suave bajo el borde del header para dar relieve */}
          <div className="fixed top-[108px] sm:top-[120px] left-0 right-0 h-8 bg-gradient-to-b from-black/25 to-transparent" />

          {/* Guirnalda frondosa continua justo debajo del Header */}
          <div className="fixed top-[108px] sm:top-[120px] left-0 right-0 flex justify-center overflow-hidden">
            <div className="flex items-start">
              <CenterGarlandSegmentSVG />
              <CenterGarlandSegmentSVG />
              <CenterGarlandSegmentSVG />
              <CenterGarlandSegmentSVG />
              <CenterGarlandSegmentSVG />
            </div>
          </div>

          {/* Esquinas frondosas con campanas doradas, lazo rojo y caída lateral */}
          <div className="fixed top-[108px] sm:top-[120px] left-0 right-0 hidden md:flex justify-between w-full">
            <LushCornerGarlandSVG />
            <LushCornerGarlandSVG flip />
          </div>

          {/* Trineo de Papá Noel cruzando por debajo de la guirnalda */}
          <div className="fixed top-48 left-0 animate-sleigh-fly hidden sm:block">
            <SantaSleighSVG />
          </div>

          {/* Copos de nieve blancos y luminosos */}
          {snowflakes.map((flake) => (
            <div
              key={flake.id}
              className="absolute top-0 animate-snowfall-crystal"
              style={{
                left: flake.left,
                opacity: flake.opacity,
                animationDuration: flake.duration,
                animationDelay: flake.delay,
              }}
            >
              {flake.isCrystal ? (
                <SnowflakeSVG size={flake.size} />
              ) : (
                <span
                  className="block rounded-full bg-white shadow-[0_0_6px_rgba(255,255,255,0.8)]"
                  style={{ width: `${flake.size}px`, height: `${flake.size}px` }}
                />
              )}
            </div>
          ))}
        </div>
      )}

      {/* Escena navideña completa + botón de control en esquina inferior izquierda */}
      <div className="fixed bottom-4 left-4 z-50 flex flex-col items-start">
        {enabled && (
          <div aria-hidden="true" className="pointer-events-none -mb-1.5 ml-1 hidden sm:block">
            <FestiveCornerSceneSVG />
          </div>
        )}

        <button
          type="button"
          onClick={() => setEnabled((prev) => !prev)}
          title={enabled ? 'Ocultar decoración navideña' : 'Mostrar decoración navideña'}
          aria-label={enabled ? 'Ocultar decoración navideña' : 'Mostrar decoración navideña'}
          className="flex items-center gap-1.5 rounded-full bg-white/95 px-3.5 py-1.5 text-xs font-semibold text-emerald-950 shadow-lg ring-1 ring-emerald-900/15 backdrop-blur-sm transition hover:bg-emerald-50"
        >
          <span className="text-sm leading-none">{enabled ? '🎄' : '❄️'}</span>
          <span>{enabled ? 'Modo festivo' : 'Activar Navidad'}</span>
        </button>
      </div>
    </>
  );
}
