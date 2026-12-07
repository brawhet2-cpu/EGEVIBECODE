import React from 'react';
import { DiagramSpec } from '../shared/types';

interface Props {
  spec: DiagramSpec;
}

export const MathDiagram: React.FC<Props> = React.memo(({ spec }) => {
  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 flex flex-col items-center">
      {spec.kind === 'right_triangle' && (
        <svg viewBox="0 0 280 180" className="w-full max-w-[260px] h-auto" aria-label="Прямоугольный треугольник">
          {/* Grid */}
          <defs>
            <pattern id="smallGrid" width="20" height="20" patternUnits="userSpaceOnUse">
              <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#E2E8F0" strokeWidth="0.7" />
            </pattern>
          </defs>
          <rect width="280" height="180" fill="url(#smallGrid)" rx="8" />
          {/* Right angle marker at C (50, 145) */}
          <path d="M 50 130 L 65 130 L 65 145" fill="none" stroke="#64748B" strokeWidth="1.5" />
          {/* Triangle */}
          <polygon
            points="50,145 50,35 225,145"
            fill="rgba(37, 99, 235, 0.08)"
            stroke="#1E293B"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          {/* Vertices */}
          <circle cx="50" cy="35" r="3.5" fill="#2563EB" />
          <circle cx="50" cy="145" r="3.5" fill="#2563EB" />
          <circle cx="225" cy="145" r="3.5" fill="#2563EB" />
          <text x="36" y="34" className="fill-slate-800 text-[12px] font-semibold font-mono">A</text>
          <text x="34" y="156" className="fill-slate-800 text-[12px] font-semibold font-mono">C</text>
          <text x="232" y="154" className="fill-slate-800 text-[12px] font-semibold font-mono">B</text>
          {spec.labels.b && (
            <text x="10" y="96" className="fill-blue-700 text-[11px] font-mono font-medium">
              {spec.labels.b}
            </text>
          )}
          {spec.labels.a && (
            <text x="120" y="164" className="fill-slate-700 text-[11px] font-mono font-medium">
              {spec.labels.a}
            </text>
          )}
          {spec.labels.c && (
            <text x="144" y="80" className="fill-violet-700 text-[11px] font-mono font-semibold">
              {spec.labels.c}
            </text>
          )}
        </svg>
      )}

      {spec.kind === 'circle_inscribed' && (
        <svg viewBox="0 0 260 180" className="w-full max-w-[240px] h-auto" aria-label="Окружность с углами">
          <circle cx="130" cy="90" r="68" fill="rgba(124, 58, 237, 0.05)" stroke="#1E293B" strokeWidth="2" />
          {/* Points A(80,136), B(180,136), C(155,27), O(130,90) */}
          {/* Central angle AOB */}
          <polyline points="80,136 130,90 180,136" fill="none" stroke="#EA580C" strokeWidth="2" />
          {/* Inscribed angle ACB */}
          <polyline points="80,136 155,27 180,136" fill="none" stroke="#2563EB" strokeWidth="2" />
          {/* Arc AB highlight */}
          <path d="M 80 136 A 68 68 0 0 0 180 136" fill="none" stroke="#059669" strokeWidth="3" />
          <circle cx="130" cy="90" r="3.5" fill="#EA580C" />
          <circle cx="80" cy="136" r="3.5" fill="#1E293B" />
          <circle cx="180" cy="136" r="3.5" fill="#1E293B" />
          <circle cx="155" cy="27" r="3.5" fill="#2563EB" />
          <text x="125" y="80" className="fill-orange-600 text-[11px] font-mono font-semibold">
            O ({spec.centralAngle ?? '2α'})
          </text>
          <text x="162" y="26" className="fill-blue-700 text-[11px] font-mono font-semibold">
            C ({spec.inscribedAngle ?? 'α'})
          </text>
          <text x="64" y="148" className="fill-slate-800 text-[12px] font-mono font-semibold">A</text>
          <text x="186" y="148" className="fill-slate-800 text-[12px] font-mono font-semibold">B</text>
        </svg>
      )}

      {spec.kind === 'trapezoid' && (
        <svg viewBox="0 0 280 170" className="w-full max-w-[260px] h-auto" aria-label="Трапеция">
          <polygon
            points="85,40 195,40 240,135 40,135"
            fill="rgba(5, 150, 105, 0.08)"
            stroke="#1E293B"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <line x1="85" y1="40" x2="85" y2="135" stroke="#EA580C" strokeWidth="1.8" strokeDasharray="4 3" />
          <path d="M 85 123 L 97 123 L 97 135" fill="none" stroke="#EA580C" strokeWidth="1.4" />
          <text x="122" y="30" className="fill-slate-800 text-[11px] font-mono font-semibold">{spec.topBase}</text>
          <text x="120" y="155" className="fill-slate-800 text-[11px] font-mono font-semibold">{spec.bottomBase}</text>
          {spec.height && (
            <text x="92" y="92" className="fill-orange-600 text-[11px] font-mono font-semibold">{spec.height}</text>
          )}
        </svg>
      )}

      {spec.kind === 'vectors_grid' && (
        <svg viewBox="0 0 260 180" className="w-full max-w-[240px] h-auto" aria-label="Векторы на координатной плоскости">
          <defs>
            <marker id="arrowBlue" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
              <path d="M0,0 L0,6 L7,3 z" fill="#2563EB" />
            </marker>
            <marker id="arrowPurple" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
              <path d="M0,0 L0,6 L7,3 z" fill="#7C3AED" />
            </marker>
          </defs>
          {/* Axes */}
          <line x1="20" y1="95" x2="240" y2="95" stroke="#94A3B8" strokeWidth="1.2" />
          <line x1="110" y1="15" x2="110" y2="170" stroke="#94A3B8" strokeWidth="1.2" />
          {/* Vector 1 */}
          <line
            x1="110"
            y1="95"
            x2={110 + spec.v1[0] * 10}
            y2={95 - spec.v1[1] * 7}
            stroke="#2563EB"
            strokeWidth="2.4"
            markerEnd="url(#arrowBlue)"
          />
          {/* Vector 2 */}
          <line
            x1="110"
            y1="95"
            x2={110 + spec.v2[0] * 10}
            y2={95 - spec.v2[1] * 7}
            stroke="#7C3AED"
            strokeWidth="2.4"
            markerEnd="url(#arrowPurple)"
          />
          <text
            x={116 + spec.v1[0] * 10}
            y={95 - spec.v1[1] * 7}
            className="fill-blue-700 text-[11px] font-mono font-semibold"
          >
            {spec.label1}
          </text>
          <text
            x={116 + spec.v2[0] * 10}
            y={95 - spec.v2[1] * 7 + 4}
            className="fill-violet-700 text-[11px] font-mono font-semibold"
          >
            {spec.label2}
          </text>
          <text x="232" y="88" className="fill-slate-500 text-[10px] font-mono">x</text>
          <text x="116" y="22" className="fill-slate-500 text-[10px] font-mono">y</text>
        </svg>
      )}

      {spec.kind === 'derivative_graph' && (
        <svg viewBox="0 0 300 180" className="w-full max-w-[290px] h-auto" aria-label="График производной">
          <defs>
            <pattern id="derivGrid" width="24" height="24" patternUnits="userSpaceOnUse">
              <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#E2E8F0" strokeWidth="0.8" />
            </pattern>
          </defs>
          <rect width="300" height="180" fill="url(#derivGrid)" rx="8" />
          {/* Axes: x in [-3, 7] => map x to [20..280]; y in [-3, 3] => map y to [160..20] */}
          <line x1="15" y1="90" x2="288" y2="90" stroke="#475569" strokeWidth="1.5" />
          <line x1="98" y1="12" x2="98" y2="168" stroke="#475569" strokeWidth="1.5" />
          <text x="280" y="83" className="fill-slate-600 text-[10px] font-mono">x</text>
          <text x="104" y="20" className="fill-slate-600 text-[10px] font-mono">y = f′(x)</text>
          {/* Smooth cubic-like polyline */}
          <path
            d="M 33 43 C 58 68, 66 90, 72 90 C 90 90, 108 136, 124 136 C 142 136, 152 90, 163 90 C 180 90, 188 38, 202 38 C 218 38, 232 90, 241 90 C 252 90, 260 112, 267 125"
            fill="none"
            stroke="#059669"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          {/* Zero crossings highlighted */}
          <circle cx="72" cy="90" r="3.5" fill="#DC2626" />
          <circle cx="163" cy="90" r="3.5" fill="#2563EB" />
          <circle cx="241" cy="90" r="3.5" fill="#DC2626" />
          <text x="90" y="103" className="fill-slate-500 text-[10px] font-mono">0</text>
        </svg>
      )}

      {spec.kind === 'parabola_graph' && (
        <svg viewBox="0 0 280 180" className="w-full max-w-[260px] h-auto" aria-label="График параболы">
          <defs>
            <pattern id="parGrid" width="20" height="20" patternUnits="userSpaceOnUse">
              <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#E2E8F0" strokeWidth="0.8" />
            </pattern>
          </defs>
          <rect width="280" height="180" fill="url(#parGrid)" rx="8" />
          <line x1="20" y1="100" x2="260" y2="100" stroke="#475569" strokeWidth="1.4" />
          <line x1="100" y1="15" x2="100" y2="168" stroke="#475569" strokeWidth="1.4" />
          {/* Parabola vertex at (2, -3) -> (140, 160), passes through (0,1)->(100,80), (4,1)->(180,80) */}
          <path
            d="M 80 20 Q 140 245 200 20"
            fill="none"
            stroke="#2563EB"
            strokeWidth="2.5"
          />
          <circle cx="140" cy="132" r="3.5" fill="#EA580C" />
          <text x="148" y="140" className="fill-orange-600 text-[10px] font-mono font-semibold">(2; −3)</text>
          <text x="250" y="94" className="fill-slate-500 text-[10px] font-mono">x</text>
          <text x="106" y="24" className="fill-slate-500 text-[10px] font-mono">y</text>
        </svg>
      )}

      {spec.kind === 'cylinder_cone' && (
        <svg viewBox="0 0 240 170" className="w-full max-w-[220px] h-auto" aria-label="Конус и цилиндр">
          <ellipse cx="120" cy="132" rx="60" ry="18" fill="rgba(5, 150, 105, 0.08)" stroke="#1E293B" strokeWidth="2" />
          <line x1="60" y1="132" x2="120" y2="28" stroke="#1E293B" strokeWidth="2" />
          <line x1="180" y1="132" x2="120" y2="28" stroke="#1E293B" strokeWidth="2" />
          <line x1="120" y1="28" x2="120" y2="132" stroke="#EA580C" strokeWidth="1.6" strokeDasharray="4 3" />
          <line x1="120" y1="132" x2="180" y2="132" stroke="#2563EB" strokeWidth="1.8" />
          <text x="125" y="85" className="fill-orange-600 text-[11px] font-mono font-semibold">{spec.hLabel ?? 'h'}</text>
          <text x="146" y="126" className="fill-blue-700 text-[11px] font-mono font-semibold">{spec.rLabel ?? 'R'}</text>
        </svg>
      )}

      {spec.caption && (
        <p className="mt-2 text-xs text-slate-500 text-center">{spec.caption}</p>
      )}
    </div>
  );
});
